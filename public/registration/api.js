// Small fetch wrapper for the appointments API.
const base = "/api/appointments";

const request = async (url, method = "GET", body) => {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
  return result;
};

export const listAppointments = () => request(base);
export const registerAppointment = (data) => request(base, "POST", data);
export const changeStatus = (pk, status, options = {}) =>
  request(`${base}/${pk}`, "PUT", { status, ...options });

