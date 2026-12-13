import Layout from "@/components/Layout";
import {useEffect, useState} from "react";
import axios from "axios";
import {withSwal} from "react-sweetalert2";

const emptyForm = { name: "", siteUrl: "", enabled: true };

function PartnersPage({swal}) {
  const [partners, setPartners] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");

  function fetchPartners() {
    axios.get("/api/partners").then((result) => {
      setPartners(result.data);
    }).catch((error) => {
      swal.fire({
        title: "Грешка",
        text: error.response?.data?.message || "Неуспешно зареждане",
        icon: "error",
      });
    });
  }

  useEffect(() => {
    fetchPartners();
  }, []);

  function editPartner(partner) {
    setEditingId(partner._id);
    setForm({
      name: partner.name,
      siteUrl: partner.siteUrl,
      enabled: partner.enabled !== false,
    });
  }

  function resetForm() {
    setEditingId("");
    setForm(emptyForm);
  }

  async function savePartner(ev) {
    ev.preventDefault();
    const payload = {
      name: form.name,
      siteUrl: form.siteUrl,
      enabled: form.enabled,
    };
    try {
      if (editingId) {
        await axios.put("/api/partners", { ...payload, _id: editingId });
      } else {
        await axios.post("/api/partners", payload);
      }
      resetForm();
      fetchPartners();
      swal.fire({
        title: "Успех",
        text: "Партньорът е записан",
        icon: "success",
      });
    } catch (error) {
      swal.fire({
        title: "Грешка",
        text: error.response?.data?.message || "Неуспешен запис",
        icon: "error",
      });
    }
  }

  function removePartner(partner) {
    swal.fire({
      title: "Сигурни ли сте?",
      text: `Искате ли да изтриете ${partner.name}?`,
      showCancelButton: true,
      cancelButtonText: "Отказ",
      confirmButtonText: "Да, изтрий!",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#4b5563",
      reverseButtons: true,
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      await axios.delete("/api/partners?_id=" + partner._id);
      if (editingId === partner._id) resetForm();
      fetchPartners();
    });
  }

  return (
    <Layout>
      <h1>Партньори</h1>
      <p className="text-sm text-gray-600 mb-4">
        Екскурзиите не се копират в базата. Сайтът ги чете от WordPress адреса на партньора и ги показва в секцията на началната страница.
      </p>
      <form onSubmit={savePartner}>
        <label>{editingId ? "Редакция на партньор" : "Нов партньор"}</label>
        <label>Име</label>
        <input
          type="text"
          placeholder="Holiday Formula"
          value={form.name}
          onChange={(ev) => setForm({ ...form, name: ev.target.value })}
        />
        <label>Адрес на сайта</label>
        <input
          type="text"
          placeholder="https://www.holidayformula.com"
          value={form.siteUrl}
          onChange={(ev) => setForm({ ...form, siteUrl: ev.target.value })}
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(ev) => setForm({ ...form, enabled: ev.target.checked })}
          />
          <span>Показвай на сайта</span>
        </label>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary">
            {editingId ? "Запази" : "Добави"}
          </button>
          {editingId && (
            <button type="button" className="btn-default" onClick={resetForm}>
              Отказ
            </button>
          )}
        </div>
      </form>

      <h2>Записани партньори</h2>
      <table className="basic">
        <thead>
          <tr>
            <th>Име</th>
            <th>Адрес</th>
            <th>На сайта</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {partners.map((partner) => (
            <tr key={partner._id}>
              <td>{partner.name}</td>
              <td>{partner.siteUrl}</td>
              <td>{partner.enabled ? "да" : "скрит"}</td>
              <td className="whitespace-nowrap">
                <button type="button" className="btn-default" onClick={() => editPartner(partner)}>
                  Редактирай
                </button>
                <button type="button" className="btn-red" onClick={() => removePartner(partner)}>
                  Изтрий
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

export default withSwal(({swal}) => (
  <PartnersPage swal={swal} />
));
