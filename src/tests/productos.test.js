import { describe, it, expect } from "vitest";
import {
    estadoStock,
    filtrarProductos,
    obtenerOfertas,
    porcentajeDescuento,
    validarProducto
} from "../utils/productos.js";

const catalogoPrueba = [
    { id: 1, codigo: "ABA001", nombre: "Criollitas", descripcion: "Galletas de agua", categoria: "Abarrotes", precio: 1300, precioAnterior: 1500, stock: 40, stockCritico: 10 },
    { id: 2, codigo: "BEB001", nombre: "CocaCola", descripcion: "Bebida gaseosa", categoria: "Bebidas", precio: 1500, precioAnterior: null, stock: 8, stockCritico: 10 },
    { id: 3, codigo: "HEL001", nombre: "Helado", descripcion: "Helado vainilla", categoria: "Helados", precio: 2990, precioAnterior: null, stock: 0, stockCritico: 5 }
];

describe("Lógica de productos y catálogo", () => {
    it("filtra productos por texto y categoría", () => {
        expect(filtrarProductos(catalogoPrueba, { texto: "galletas" })).toHaveLength(1);
        expect(filtrarProductos(catalogoPrueba, { categoria: "Bebidas" })).toHaveLength(1);
        expect(filtrarProductos(catalogoPrueba, { texto: "inexistente" })).toHaveLength(0);
    });

    it("identifica ofertas y calcula porcentaje de descuento", () => {
        const ofertas = obtenerOfertas(catalogoPrueba);
        expect(ofertas).toHaveLength(1);
        expect(porcentajeDescuento(ofertas[0])).toBe(13);
        expect(porcentajeDescuento(catalogoPrueba[1])).toBe(0);
    });

    it("clasifica correctamente el estado de stock (disponible, critico, agotado)", () => {
        expect(estadoStock(catalogoPrueba[0])).toBe("disponible");
        expect(estadoStock(catalogoPrueba[1])).toBe("critico");
        expect(estadoStock(catalogoPrueba[2])).toBe("agotado");
    });

    it("valida formulario de producto y rechaza códigos duplicados", () => {
        const erroresDuplicado = validarProducto({
            codigo: "ABA001",
            nombre: "Otro",
            descripcion: "Desc",
            precio: "1000",
            precioAnterior: "",
            categoria: "Abarrotes",
            stock: "10",
            stockCritico: "2"
        }, catalogoPrueba);
        expect(erroresDuplicado.codigo).toBeDefined();

        const sinErrores = validarProducto({
            codigo: "NEW001",
            nombre: "Producto Nuevo",
            descripcion: "Descripción válida",
            precio: "1200",
            precioAnterior: "1500",
            categoria: "Abarrotes",
            stock: "20",
            stockCritico: "5"
        }, catalogoPrueba);
        expect(Object.keys(sinErrores)).toHaveLength(0);
    });
});
