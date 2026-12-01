import { describe, it, expect, vi, afterEach } from "vitest";
import { adaptarVentaAOrden, apiLogin, apiObtenerSesionActual } from "../services/api.js";

describe("Cliente API REST (sin localStorage, con credentials: include)", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("adapta una venta del backend al formato de orden/boleta del frontend", () => {
        const ventaBackend = {
            idVenta: 10,
            numeroBoleta: "AC-999001",
            fechaVenta: "2026-11-23T15:00:00.000Z",
            idUsuario: 5,
            clienteNombre: "Laura Fernández",
            clienteCorreo: "laura.fernandez@gmail.com",
            direccion: "Av. Pajaritos 1234",
            comuna: "Maipú",
            metodoPago: "WebPay",
            estado: "Pagado",
            totalVenta: 2600,
            detalleVentas: [
                { idDetalle: 1, idProducto: 1, nombreProducto: "Criollitas", cantidad: 2, precioUnitario: 1300, subTotal: 2600 }
            ]
        };

        const orden = adaptarVentaAOrden(ventaBackend);
        expect(orden.id).toBe("AC-999001");
        expect(orden.total).toBe(2600);
        expect(orden.unidades).toBe(2);
        expect(orden.items[0].nombre).toBe("Criollitas");
    });

    it("envía credentials: 'include' al autenticar y consultar /auth/me", async () => {
        const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            status: 200,
            text: async () => JSON.stringify({
                autenticado: true,
                token: "jwt-demo",
                usuario: { id: 1, nombre: "Admin", rol: "ADMINISTRADOR" }
            })
        });

        const resLogin = await apiLogin("alvaro.ramirez@duoc.cl", "admin");
        expect(resLogin.usuario.rol).toBe("ADMINISTRADOR");
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining("/auth/login"),
            expect.objectContaining({ credentials: "include", method: "POST" })
        );

        const resMe = await apiObtenerSesionActual();
        expect(resMe.autenticado).toBe(true);
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining("/auth/me"),
            expect.objectContaining({ credentials: "include", method: "GET" })
        );
    });
});
