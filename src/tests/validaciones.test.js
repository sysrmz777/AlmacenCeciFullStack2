import { describe, it, expect } from "vitest";
import {
    esCorreoPermitido,
    esStockCritico,
    validarConfirmacion,
    validarCorreo,
    validarPassword,
    validarRut
} from "../utils/validaciones.js";

describe("Validaciones de Almacén Cecilia", () => {
    it("valida correctamente RUT chileno usando algoritmo Módulo 11", () => {
        expect(validarRut("19011029-K")).toBe(true);
        expect(validarRut("19011022-2")).toBe(true);
        expect(validarRut("19011029-5")).toBe(false);
        expect(validarRut("")).toBe(false);
    });

    it("permite solo dominios @duoc.cl, @profesor.duoc.cl y @gmail.com", () => {
        expect(esCorreoPermitido("cliente@duoc.cl")).toBe(true);
        expect(esCorreoPermitido("docente@profesor.duoc.cl")).toBe(true);
        expect(esCorreoPermitido("usuario@gmail.com")).toBe(true);
        expect(esCorreoPermitido("otro@hotmail.com")).toBe(false);
        expect(validarCorreo("usuario@gmail.com").valido).toBe(true);
        expect(validarCorreo("malo@yahoo.cl").valido).toBe(false);
    });

    it("valida longitud de contraseña entre 4 y 10 caracteres", () => {
        expect(validarPassword("1234").valido).toBe(true);
        expect(validarPassword("123").valido).toBe(false);
        expect(validarPassword("12345678901").valido).toBe(false);
    });

    it("detecta cuando la confirmación de contraseña coincide o difiere", () => {
        expect(validarConfirmacion("clave1", "clave1").valido).toBe(true);
        expect(validarConfirmacion("clave1", "otra").valido).toBe(false);
    });

    it("detecta stock crítico cuando stock <= stockCritico", () => {
        expect(esStockCritico(5, 10)).toBe(true);
        expect(esStockCritico(10, 10)).toBe(true);
        expect(esStockCritico(15, 10)).toBe(false);
    });
});
