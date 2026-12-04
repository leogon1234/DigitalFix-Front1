import axios from 'axios';
import { loginRequest } from "../config/authConfig";

// direccion del bff obtenida de las variables de entorno
const BFF_URL = import.meta.env.VITE_BFF_URL || "";
const NOTIFY_URL = import.meta.env.VITE_NOTIFY_URL;

// peticion general al backend con token de autorizacion
export async function apiFetch(msalInstance, endpoint, options = {}) {
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length === 0) {
        throw new Error("No hay sesion iniciada en Microsoft");
    }

    let tokenResponse;
    try {
        tokenResponse = await msalInstance.acquireTokenSilent({
            ...loginRequest,
            account: accounts[0]
        });
    } catch {
        tokenResponse = await msalInstance.acquireTokenPopup(loginRequest);
    }

    const headers = {
        "Authorization": `Bearer ${tokenResponse.accessToken}`,
        ...options.headers,
    };
    if (options.body || options.data) {
        headers["Content-Type"] = "application/json";
    }
    console.log("TOKEN ACCESS:", tokenResponse.accessToken);

    const payload = options.body 
        ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body)
        : (options.data || undefined);

    try {
        const response = await axios({
            url: `${BFF_URL}${endpoint}`,
            method: options.method || 'GET',
            headers,
            data: payload,
        });
        return response.data;
    } catch (error) {
        console.error("API call error en", endpoint, ":", error.response?.status, error.response?.data || error.message);
        const serverMsg = error.response?.data?.message || (typeof error.response?.data === 'string' ? error.response.data : '');
        throw new Error(serverMsg || 'Acceso denegado o falla en servidor');
    }
}

//leer los roles del usuario desde el token jwt
export async function getBackendRoles(msalInstance) {
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length === 0) return [];
    try {
        const tokenResponse = await msalInstance.acquireTokenSilent({
            ...loginRequest,
            account: accounts[0]
        });
        const token = tokenResponse.accessToken;
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        const decoded = JSON.parse(jsonPayload);
        return decoded.roles || [];
    } catch (e) {
        console.error("Error decoding token", e);
        return [];
    }
}

//llamadas a la api para el catalogo
export const catalogApi = {
    getAll: (msalInstance) => apiFetch(msalInstance, "/api/catalog/services"),
    
    create: (msalInstance, item) => apiFetch(msalInstance, "/api/catalog/services", {
        method: "POST",
        body: JSON.stringify(item),
    }),

    update: (msalInstance, id, item) => apiFetch(msalInstance, `/api/catalog/services/${id}`, {
        method: "PUT",
        body: JSON.stringify(item),
    }),
};

// llamadas a la api para las ordenes de trabajo
export const workOrdersApi = {
    getAll: (msalInstance) => apiFetch(msalInstance, "/api/workorders"),
    
    create: (msalInstance, order) => apiFetch(msalInstance, "/api/workorders", {
        method: "POST",
        body: JSON.stringify(order),
    }),
    
    updateStatus: (msalInstance, id, status, tecnico, total) => apiFetch(msalInstance, `/api/workorders/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, tecnico, ...(total != null ? { total } : {}) }),
    }),

    // Solicitud asincrona de reporte PDF
    requestReport: (msalInstance, id, orderData) => apiFetch(msalInstance, `/api/workorders/${id}/report`, {
        method: "POST",
        body: JSON.stringify(orderData || {}),
    }),
};

//llamadas para el reporte de auditoria y trazabilidad
export const reportsApi = {
    solicitarReporteAdmin: async (orden) => {
        const payload = {
            orderId: orden.id,
            clienteNombre: orden.clienteNombre || "Cliente General",
            tecnicoAsignado: orden.tecnicoAsignado || "Sin asignar",
            descripcion: orden.descripcionProblema || orden.descripcion || "Servicio técnico",
            total: orden.total || 0.0
        };

        const response = await axios({
            url: `${NOTIFY_URL}/reportes`,
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            data: payload
        });
        return response.data;
    }
};

//consultas de historial de auditoria
export const auditApi = {
    getAll: (msalInstance) => apiFetch(msalInstance, "/api/audit"),
    getByOrder: (msalInstance, ordenId) => apiFetch(msalInstance, `/api/audit/order/${ordenId}`),
    getByActor: (msalInstance, email) => apiFetch(msalInstance, `/api/audit/actor?email=${encodeURIComponent(email)}`),
};

//consultas de indicadores y servicio
export const reportApi = {
    getKpis: (msalInstance, range = "last24h") => apiFetch(msalInstance, `/api/report/kpis?range=${range}`),
    getTopServices: (msalInstance, range = "last7d") => apiFetch(msalInstance, `/api/report/top-services?range=${range}`),
};

