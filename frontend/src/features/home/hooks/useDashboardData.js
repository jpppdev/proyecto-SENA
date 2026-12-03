import { useEffect, useState } from "react";
import { getInventory } from "@/features/inventory/services/inventoryServices";
import { getOrders } from "@/features/order/services/orderServices";
import { getBlockedAccountCount } from "@/features/auth/schemas/authService";
import { API_URL } from "@/features/config";

const refreshInterval = 60_000;

async function getOperationalNotifications(signal) {
  const response = await fetch(`${API_URL}/notifications`, {
    signal,
    headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
  });
  if (!response.ok) throw new Error("No se pudieron cargar las notificaciones operativas.");
  return response.json();
}

export default function useDashboardData({ canViewOrders, canViewInventory, isAdmin }) {
  const [orders, setOrders] = useState({ data: null, error: false });
  const [inventory, setInventory] = useState({ data: null, error: false });
  const [security, setSecurity] = useState({ data: null, error: false });
  const [operational, setOperational] = useState({ data: null, error: false });
  const [request, setRequest] = useState(0);

  useEffect(() => {
    let ordersRequest;
    let inventoryRequest;
    let securityRequest;
    let operationalRequest;

    async function load(fetchData, setResult, signal) {
      try {
        const data = await fetchData(signal);
        if (!signal.aborted) setResult({ data, error: false });
      } catch {
        if (!signal.aborted) setResult((previous) => ({ ...previous, error: true }));
      }
    }

    function loadOrders() {
      if (!canViewOrders) return;
      ordersRequest?.abort();
      ordersRequest = new AbortController();
      return load(getOrders, setOrders, ordersRequest.signal);
    }

    function loadInventory() {
      if (!canViewInventory) return;
      inventoryRequest?.abort();
      inventoryRequest = new AbortController();
      return load(getInventory, setInventory, inventoryRequest.signal);
    }

    function loadOperational() {
      operationalRequest?.abort();
      operationalRequest = new AbortController();
      return load(getOperationalNotifications, setOperational, operationalRequest.signal);
    }

    function onOrdersUpdated() {
      loadOrders();
      loadInventory();
      loadOperational();
    }

    function refresh() {
      if (document.hidden) return;
      loadOrders();
      loadInventory();
      loadOperational();
      if (isAdmin) {
        securityRequest?.abort();
        securityRequest = new AbortController();
        load(getBlockedAccountCount, setSecurity, securityRequest.signal);
      }
    }

    refresh();
    const timer = window.setInterval(refresh, refreshInterval);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("orders:updated", onOrdersUpdated);
    window.addEventListener("inventory:updated", loadInventory);
    window.addEventListener("menu:updated", loadOperational);
    window.addEventListener("users:updated", loadOperational);

    return () => {
      ordersRequest?.abort();
      inventoryRequest?.abort();
      securityRequest?.abort();
      operationalRequest?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("orders:updated", onOrdersUpdated);
      window.removeEventListener("inventory:updated", loadInventory);
      window.removeEventListener("menu:updated", loadOperational);
      window.removeEventListener("users:updated", loadOperational);
    };
  }, [request, canViewOrders, canViewInventory, isAdmin]);

  return {
    orders: canViewOrders ? orders : { data: [], error: false },
    inventory: canViewInventory ? inventory : { data: [], error: false },
    security: isAdmin ? security : { data: 0, error: false },
    operational,
    retry: () => setRequest((previous) => previous + 1),
  };
}
