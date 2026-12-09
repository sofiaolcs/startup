import React from 'react';
import './clothes.css';
import { NavLink } from 'react-router-dom';
import { compressImage } from '../compressImage';

export function Clothes() {
const [clothes, setClothes] = React.useState([]);
const [search, setSearch] = React.useState('');
const [filterType, setFilterType] = React.useState('');

React.useEffect(() => {
  async function loadClothes() {
    const response = await fetch('/api/clothes');

    if (response.ok) {
      const data = await response.json();
      setClothes(data);
    }
  }

  loadClothes();
}, []);

  const [name, setName] = React.useState('');
  const [type, setType] = React.useState('');
  const [color, setColor] = React.useState('');
  const [brand, setBrand] = React.useState('');
  const [imageFile, setImageFile] = React.useState(null);
  const [error, setError] = React.useState('');

 async function handleSubmit(event) {
  event.preventDefault();

  async function saveClothing(image) {
    const newClothing = {
      name: name.trim(),
      type,
      color,
      brand,
      image,
    };

    try {
      const response = await fetch('/api/clothes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newClothing),
      });

      if (!response.ok) {
        setError('Could not save clothing item.');
        return;
      }

      const savedClothing = await response.json();

      setClothes((previous) => [...previous, savedClothing]);

      setName('');
      setType('');
      setColor('');
      setBrand('');
      setImageFile(null);
      setError('');
    } catch {
      setError('Could not connect to the server.');
    }
  }

  if (!imageFile) {
    await saveClothing('');
    return;
  }

  try {
  const compressedImage = await compressImage(imageFile);
  await saveClothing(compressedImage);
  } catch (error) {
    setError('Could not compress the image. Please try another one.');
  }
}

 async function handleRemove(id) {
  try {
    const response = await fetch(`/api/clothes/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      setError('Could not remove clothing item.');
      return;
    }

    setClothes((currentClothes) =>
      currentClothes.filter((item) => item.id !== id)
    );
  } catch {
    setError('Could not connect to the server.');
  }
}

const filteredClothes = clothes.filter((item) => {
  const matchesSearch = item.name
    .toLowerCase()
    .includes(search.trim().toLowerCase());

  const matchesType =
    filterType === '' || item.type === filterType;

  return matchesSearch && matchesType;
});

  return (
    <main>
      <section>
        <div className="buttons">
          <NavLink to="/create-outfit" className="button">
            Create outfit
          </NavLink>

          <NavLink to="/closet" className="button">
            See outfits
          </NavLink>
        </div>

        <h1>Add Clothes</h1>

        <form className="clothes-form" onSubmit={handleSubmit}>
          <label htmlFor="clothing-name">Name</label>
          <input
            type="text"
            id="clothing-name"
            placeholder="White T-Shirt"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label htmlFor="clothing-type">Type</label>
          <select
            id="clothing-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            required
          >
            <option value="">Select a type</option>
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
            <option value="dress">Dress</option>
            <option value="shoes">Shoes</option>
            <option value="outerwear">Outerwear</option>
            <option value="accessory">Accessory</option>
          </select>

          <label htmlFor="clothing-color">Color</label>
          <input
            type="text"
            id="clothing-color"
            placeholder="White"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            required
          />

          <label htmlFor="clothing-brand">Brand</label>
          <input
            type="text"
            id="clothing-brand"
            placeholder="Example Brand"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
          />

          <label htmlFor="clothing-image">Image</label>
          <input
            type="file"
            id="clothing-image"
            accept="image/*"
            onChange={(event) =>
              setImageFile(event.target.files[0] || null)
            }
          />

          {error && <p role="alert">{error}</p>}

          <button type="submit">Add Clothing</button>
        </form>

        <h1>My Clothes</h1>

        <div className="clothes-filters">
        <input
          type="search"
          placeholder="Search your clothes..."
          aria-label="Search clothes"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          aria-label="Filter clothing type"
          value={filterType}
          onChange={(event) => setFilterType(event.target.value)}
        >
          <option value="">All clothing types</option>
          <option value="top">Tops</option>
          <option value="bottom">Bottoms</option>
          <option value="dress">Dresses</option>
          <option value="shoes">Shoes</option>
          <option value="outerwear">Outerwear</option>
          <option value="accessory">Accessories</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearch('');
            setFilterType('');
          }}
        >
          Clear filters
        </button>
      </div>

      <p>
        Showing {filteredClothes.length} of {clothes.length} clothing items
      </p>

        <div className="clothes">
          {clothes.length === 0 ? (
            <p>Your closet is empty. Add your first clothing item!</p>
          ) : filteredClothes.length === 0 ? (
            <p>No clothing items match your search.</p>
          ) : (
            filteredClothes.map((item) => (
              <article key={item.id}>
                <h2>{item.name}</h2>
                <p>
                  Type:{' '}
                  {item.type.charAt(0).toUpperCase() +
                    item.type.slice(1)}
                </p>
                <p>Color: {item.color}</p>

                {item.brand && <p>Brand: {item.brand}</p>}

                {item.image && (
                  <img src={item.image} alt={item.name} />
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                >
                  Remove
                </button>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
