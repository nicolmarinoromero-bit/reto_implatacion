import { useEffect, useState } from "react";

const vacio = { nombre: "", marca: "", categoria: "", precio: "", stock: "" };
const moneda = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

export default function App() {
  const [productos, setProductos] = useState([]);
  const [version, setVersion] = useState("…");
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");

  async function cargar() {
    const respuesta = await fetch("/api/productos");
    setProductos(await respuesta.json());
  }

  useEffect(() => {
    cargar();
    fetch("/api/version").then((r) => r.json()).then((d) => setVersion(d.version));
  }, []);

  async function guardar(evento) {
    evento.preventDefault();
    setError("");
    const respuesta = await fetch("/api/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, precio: Number(form.precio), stock: Number(form.stock) }),
    });
    if (!respuesta.ok) {
      const cuerpo = await respuesta.json();
      setError(typeof cuerpo.detail === "string" ? cuerpo.detail : "Datos inválidos");
      return;
    }
    setForm(vacio);
    cargar();
  }

  const campo = (nombre) => ({
    name: nombre,
    value: form[nombre],
    onChange: (e) => setForm({ ...form, [nombre]: e.target.value }),
    required: true,
  });

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Tienda de cosméticos</h1>
      <p>Versión desplegada: <strong>{version}</strong></p>

      <form onSubmit={guardar} style={{ display: "grid", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <input placeholder="Nombre del producto" {...campo("nombre")} />
        <input placeholder="Marca" {...campo("marca")} />
        <input placeholder="Categoría" {...campo("categoria")} />
        <input placeholder="Precio (COP)" type="number" min="0.01" step="0.01" {...campo("precio")} />
        <input placeholder="Stock" type="number" min="0" step="1" {...campo("stock")} />
        <button type="submit">Agregar producto</button>
        {error && <p role="alert" style={{ color: "crimson" }}>{error}</p>}
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr><th align="left">Producto</th><th align="left">Marca</th><th align="left">Categoría</th><th align="right">Precio</th><th align="right">Stock</th></tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id}><td>{p.nombre}</td><td>{p.marca}</td><td>{p.categoria}</td><td align="right">{moneda.format(p.precio)}</td><td align="right">{p.stock}</td></tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
