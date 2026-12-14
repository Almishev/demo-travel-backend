import Layout from "@/components/Layout";
import {useEffect, useState} from "react";
import axios from "axios";
import Spinner from "@/components/Spinner";
import { withSwal } from 'react-sweetalert2';
import Image from "next/image";

function Categories({swal}) {
  const [editedCategory, setEditedCategory] = useState(null);
  const [name,setName] = useState('');
  const [parentCategory,setParentCategory] = useState('');
  const [categories,setCategories] = useState([]);
  const [image,setImage] = useState('');
  const [isUploading,setIsUploading] = useState(false);
  useEffect(() => {
    fetchCategories();
  }, [])
  function fetchCategories() {
    axios.get('/api/categories').then(result => {
      setCategories(result.data);
    });
  }
  async function saveCategory(ev){
    ev.preventDefault();
    if (!name || !name.trim()) {
      alert('Моля, въведете име на категорията');
      return;
    }
    const link = image.trim();
    if (link && !/^https?:\/\//i.test(link)) {
      alert("Адресът на снимката трябва да започва с http:// или https://");
      return;
    }
    const data = {
      name: name.trim(),
      parentCategory,
      image: link,
    };
    if (editedCategory) {
      data._id = editedCategory._id;
      await axios.put('/api/categories', data);
      setEditedCategory(null);
    } else {
      await axios.post('/api/categories', data);
    }
    setName('');
    setParentCategory('');
    setImage('');
    fetchCategories();
  }
  function editCategory(category){
    setEditedCategory(category);
    setName(category.name);
    setParentCategory(category.parent?._id || '');
    setImage(category.image || '');
  }
  function deleteCategory(category){
    swal.fire({
      title: 'Сигурни ли сте?',
      text: `Искате ли да изтриете ${category.name}?`,
      showCancelButton: true,
      cancelButtonText: 'Отказ',
      confirmButtonText: 'Да, изтрий!',
      confirmButtonColor: '#dc2626', // По-тъмно червено (red-600)
      cancelButtonColor: '#4b5563', // Тъмно сиво (gray-600)
      reverseButtons: true,
    }).then(async result => {
      if (result.isConfirmed) {
        const {_id} = category;
        await axios.delete('/api/categories?_id='+_id);
        fetchCategories();
      }
    });
  }
  return (
    <Layout>
      <h1>Категории</h1>
      <label>
        {editedCategory
          ? `Редактирай категория ${editedCategory.name}`
          : 'Създай нова категория'}
      </label>
      <form onSubmit={saveCategory}>
        <div className="flex gap-1">
          <input
            type="text"
            placeholder={'Име на категорията'}
            onChange={ev => setName(ev.target.value)}
            value={name}/>
          <select
                  onChange={ev => setParentCategory(ev.target.value)}
                  value={parentCategory}>
            <option value="">Основно меню, без родител</option>
            {categories.filter(category => category._id !== editedCategory?._id).map(category => (
              <option key={category._id} value={category._id}>{category.parent ? `${category.parent.name} / ${category.name}` : category.name}</option>
            ))}
          </select>
        </div>
        <div className="mb-2">
          <label className="block mb-1">Снимка</label>
          <div className="mb-2 flex flex-wrap gap-2 items-center">
            {image && (
              <div className="relative h-24 w-24 bg-white p-1 shadow-sm rounded border border-gray-200 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center rounded-full bg-red-600 text-white text-xs shadow z-10"
                  title="Изтрий снимката"
                >
                  ×
                </button>
                <Image
                  src={image}
                  alt="genre"
                  width={96}
                  height={96}
                  className="h-full w-full rounded object-cover"
                  unoptimized={!image?.includes("amazonaws.com")}
                />
              </div>
            )}
            {isUploading && (
              <div className="h-24 flex items-center">
                <Spinner />
              </div>
            )}
          </div>
          <label className="w-48 h-24 cursor-pointer text-center flex flex-col items-center justify-center text-sm gap-1 text-primary rounded-sm bg-white shadow-sm border border-primary">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <div>Качи снимка</div>
            <input type="file" onChange={async ev => {
              const files = ev.target?.files;
              if (files?.length > 0) {
                setIsUploading(true);
                const data = new FormData();
                for (const file of files) {
                  data.append('file', file);
                }
                const res = await axios.post('/api/upload', data);
                setImage(res.data.links?.[0] || '');
                setIsUploading(false);
              }
            }} className="hidden" />
          </label>
          <label className="block mt-2">или адрес на снимка</label>
          <input
            type="url"
            placeholder="https://"
            value={image}
            onChange={(ev) => setImage(ev.target.value)}
          />
        </div>
        <p className="text-sm text-gray-600 mb-2">
          Без родител категорията е основно меню. С избран родител става точка вътре в него. Почивки и Екскурзии по държави пак се появяват сами от офертите.
        </p>
        <div className="flex gap-1">
          {editedCategory && (
            <button
              type="button"
              onClick={() => {
                setEditedCategory(null);
                setName('');
                setParentCategory('');
              }}
              className="btn-default">Отказ</button>
          )}
          <button type="submit"
                  className="btn-primary py-1">
            Запази
          </button>
        </div>
      </form>
      {!editedCategory && (
        <table className="basic mt-4">
          <thead>
          <tr>
            <td>Име на категорията</td>
            <td>Снимка</td>
            <td>Родителска категория</td>
            <td></td>
          </tr>
          </thead>
          <tbody>
          {categories.length > 0 && categories.map(category => (
            <tr key={category._id}>
              <td>{category.name}</td>
              <td>
                {category.image && (
                  <Image
                    src={category.image}
                    alt=""
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded object-cover"
                  />
                )}
              </td>
              <td>{category?.parent?.name}</td>
              <td>
                <button
                  onClick={() => editCategory(category)}
                  className="btn-default mr-1"
                >
                  Редактирай
                </button>
                <button
                  onClick={() => deleteCategory(category)}
                  className="btn-red">Изтрий</button>
              </td>
            </tr>
          ))}
          </tbody>
        </table>
      )}
    </Layout>
  );
}

export default withSwal(({swal}, ref) => (
  <Categories swal={swal} />
));
