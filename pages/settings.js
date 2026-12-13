import Layout from "@/components/Layout";
import {useEffect, useState} from "react";
import axios from "axios";
import {withSwal} from "react-sweetalert2";

function SettingsPage({swal}) {
  const [trips, setTrips] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get("/api/trips?limit=1000").then((result) => {
      const list = result.data.products || (Array.isArray(result.data) ? result.data : []);
      const visible = list.filter((trip) => trip.status !== "archived");
      setTrips(visible);
      setSelected(visible.filter((trip) => trip.isFeatured).map((trip) => trip._id).slice(0, 6));
    }).catch(() => {
      swal.fire({
        title: "Грешка!",
        text: "Неуспешно зареждане на екскурзиите",
        icon: "error",
      });
    });
  }, []);

  function toggle(id) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 6) return current;
      return [...current, id];
    });
  }

  async function saveSettings(ev) {
    ev.preventDefault();
    setLoading(true);
    try {
      await axios.post("/api/settings", { homepageTripIds: selected });
      swal.fire({
        title: "Успех!",
        text: "Началната страница е обновена",
        icon: "success",
      });
    } catch (error) {
      swal.fire({
        title: "Грешка!",
        text: "Неуспешно запазване",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <h1>Настройки</h1>
      <form onSubmit={saveSettings} className="max-w-xl">
        <h2 className="text-lg font-semibold mb-2">Оферти на началната страница</h2>
        <p className="text-sm text-gray-600 mb-4">
          Сайтът показва до 6 от тези оферти със снимката, дестинацията и цената в евро. Видео няма.
        </p>
        <p className="text-sm mb-3">Избрани: {selected.length} от 6</p>
        <div className="border rounded bg-white divide-y mb-4">
          {trips.map((trip) => {
            const checked = selected.includes(trip._id);
            const disabled = !checked && selected.length >= 6;
            return (
              <label key={trip._id} className={`flex items-start gap-3 p-3 mb-0 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggle(trip._id)}
                />
                <span>
                  <span className="block">{trip.title}</span>
                  <span className="block text-sm text-gray-500">
                    {[trip.destinationCountry, trip.destinationCity].filter(Boolean).join(", ")}
                    {typeof trip.price === "number" ? ` · ${Math.round(trip.price)} €` : ""}
                  </span>
                </span>
              </label>
            );
          })}
          {trips.length === 0 && (
            <p className="p-3 text-sm text-gray-500 mb-0">Няма екскурзии.</p>
          )}
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Запазване..." : "Запази"}
        </button>
      </form>
    </Layout>
  );
}

export default withSwal(({swal}) => (
  <SettingsPage swal={swal} />
));
