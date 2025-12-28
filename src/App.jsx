import { useState, useEffect } from 'react'

function App() {
  const [movies, setMovies] = useState([])
  const [query, setQuery] = useState('star')
  const [selectedMovie, setSelectedMovie] = useState(null)
  
  // 1. Стан для обраних фільмів (завантажуємо з LocalStorage при старті)
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('favorites')
    return saved ? JSON.parse(saved) : []
  })

  // 2. Зберігаємо в LocalStorage щоразу, коли список favorites змінюється
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    fetch(`https://api.tvmaze.com/search/shows?q=${query}`)
      .then(response => response.json())
      .then(data => setMovies(data))
  }, [query])

  // Функція для додавання/видалення з обраного
  const toggleFavorite = (movie, e) => {
    e.stopPropagation() // Щоб не відкривалося модальне вікно при натисканні на сердечко
    const isFav = favorites.find(fav => fav.id === movie.id)
    if (isFav) {
      setFavorites(favorites.filter(fav => fav.id !== movie.id))
    } else {
      setFavorites([...favorites, movie])
    }
  }

  const styles = {
    container: { padding: '40px 20px', backgroundColor: '#141414', minHeight: '100vh', fontFamily: 'Arial, sans-serif', color: '#fff' },
    header: { textAlign: 'center', color: '#e50914', marginBottom: '20px' },
    searchBox: { textAlign: 'center', marginBottom: '40px' },
    input: { padding: '12px 20px', width: '100%', maxWidth: '400px', borderRadius: '25px', border: 'none', outline: 'none' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '25px', maxWidth: '1200px', margin: '0 auto' },
    card: { backgroundColor: '#2f2f2f', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', position: 'relative' },
    favBtn: { position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: '35px', height: '35px', cursor: 'pointer', fontSize: '1.2rem', color: '#e50914', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    sectionTitle: { textAlign: 'center', color: '#ffd700', margin: '40px 0 20px' },
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' },
    modalContent: { backgroundColor: '#222', padding: '30px', borderRadius: '15px', maxWidth: '600px', width: '100%', position: 'relative' }
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Project 0: Movie Finder</h1>
      
      <div style={styles.searchBox}>
        <input 
          type="text" placeholder="Шукати нові фільми..." 
          style={styles.input} value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* РОЗДІЛ ОБРАНОГО (показуємо тільки якщо там щось є) */}
      {favorites.length > 0 && (
        <>
          <h2 style={styles.sectionTitle}>⭐ Моє Обране ({favorites.length})</h2>
          <div style={{...styles.grid, marginBottom: '60px'}}>
            {favorites.map(movie => (
              <div key={movie.id} style={styles.card} onClick={() => setSelectedMovie(movie)}>
                <button style={styles.favBtn} onClick={(e) => toggleFavorite(movie, e)}>❤️</button>
                <img src={movie.image?.medium} style={{ width: '100%', aspectRatio: '2/3', objectFit: 'cover' }} />
                <div style={{ padding: '10px', textAlign: 'center' }}>{movie.name}</div>
              </div>
            ))}
          </div>
          <hr style={{borderColor: '#333', maxWidth: '1200px'}} />
        </>
      )}

      {/* РЕЗУЛЬТАТИ ПОШУКУ */}
      <h2 style={{...styles.sectionTitle, color: '#fff'}}>Результати пошуку</h2>
      <div style={styles.grid}>
        {movies.map(item => {
          const isFav = favorites.find(fav => fav.id === item.show.id)
          return (
            <div key={item.show.id} style={styles.card} onClick={() => setSelectedMovie(item.show)}>
              <button style={styles.favBtn} onClick={(e) => toggleFavorite(item.show, e)}>
                {isFav ? '❤️' : '🤍'}
              </button>
              <img 
                src={item.show.image?.medium || 'https://via.placeholder.com/210x295?text=No+Image'} 
                style={{ width: '100%', aspectRatio: '2/3', objectFit: 'cover' }}
              />
              <div style={{ padding: '10px', textAlign: 'center' }}>{item.show.name}</div>
            </div>
          )
        })}
      </div>

      {/* МОДАЛЬНЕ ВІКНО */}
      {selectedMovie && (
        <div style={styles.modalOverlay} onClick={() => setSelectedMovie(null)}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <button style={{position: 'absolute', top: '10px', right: '15px', background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer'}} onClick={() => setSelectedMovie(null)}>×</button>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <img src={selectedMovie.image?.medium} style={{ borderRadius: '8px', width: '150px' }} />
              <div style={{ flex: 1 }}>
                <h2 style={{ color: '#e50914', margin: '0 0 10px' }}>{selectedMovie.name}</h2>
                <p><b>Жанри:</b> {selectedMovie.genres?.join(', ')}</p>
                <div style={{ fontSize: '0.9rem', color: '#ccc', marginTop: '10px' }} dangerouslySetInnerHTML={{ __html: selectedMovie.summary }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App