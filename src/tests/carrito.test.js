import { describe, it, expect } from "vitest";
import {
    agregarProducto,
    calcularTotal,
    cambiarCantidadItem,
    contarUnidades,
    eliminarItem
} from "../utils/carrito.js";

describe("Lógica del carrito de compras", () => {
    const prodA = { id: 1, nombre: "Criollitas", precio: 1300, stock: 3 };
    const prodB = { id: 2, nombre: "Fruna", precio: 800, stock: 10 };

    it("agrega productos respetando el tope máximo de stock", () => {
        let carrito = agregarProducto([], prodA, 2);
        expect(carrito).toHaveLength(1);
        expect(carrito[0].cantidad).toBe(2);

        carrito = agregarProducto(carrito, prodA, 5);
        expect(carrito[0].cantidad).toBe(3); // Tope de stock = 3
    });

    it("calcula correctamente el total y el conteo de unidades", () => {
        let carrito = agregarProducto([], prodA, 2);
        carrito = agregarProducto(carrito, prodB, 3);
        expect(contarUnidades(carrito)).toBe(5);
        expect(calcularTotal(carrito)).toBe(2 * 1300 + 3 * 800);
    });

    it("permite incrementar, decrementar y eliminar ítems", () => {
        let carrito = agregarProducto([], prodA, 1);
        carrito = cambiarCantidadItem(carrito, 1, 1);
        expect(carrito[0].cantidad).toBe(2);

        carrito = cambiarCantidadItem(carrito, 1, -2);
        expect(carrito).toHaveLength(0);

        carrito = agregarProducto([], prodB, 2);
        carrito = eliminarItem(carrito, 2);
        expect(carrito).toHaveLength(0);
    });
});
