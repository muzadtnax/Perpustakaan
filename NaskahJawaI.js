
// Modal Functions
function openModal() {
    document.getElementById('bookModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('bookModal').style.display = 'none';
}

// Edit Modal Functions
function openEditModal(bookId) {
    editingBookId = bookId;
    const book = window.books.find(b => b.id_buku == bookId);
    if (!book) {
        console.error('Book not found for editing:', bookId);
        showNotification('Buku tidak ditemukan', 'error');
        return;
    }

    // Populate form fields
    document.getElementById('editJudul').value = book.judul || '';
    document.getElementById('editPengarang').value = book.pengarang || '';
    document.getElementById('editPenerbit').value = book.penerbit || '';
    document.getElementById('editTahun').value = book.tahun_terbit || book.tahun || '';
    document.getElementById('editStok').value = book.stok || '';
    document.getElementById('editKategori').value = book.kategori || '';

    document.getElementById('editBookModal').style.display = 'block';
}

function closeEditModal() {
    document.getElementById('editBookModal').style.display = 'none';
}

// Form Submission
document.getElementById('bookForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const bookData = {
        judul: document.getElementById('judul').value.trim(),
        pengarang: document.getElementById('pengarang').value.trim(),
        penerbit: document.getElementById('penerbit').value.trim(),
        tahun_terbit: parseInt(document.getElementById('tahun').value),
        stok: parseInt(document.getElementById('stok').value),
        kategori: document.getElementById('kategori').value
    };

    console.log('Adding book:', bookData);

    const success = await addBook(bookData);
    if (success) {
        closeModal();
        this.reset();
        await loadBooks();
    }
});

// Close modal when clicking outside
window.addEventListener('click', function (e) {
    const modal = document.getElementById('bookModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Search functionality
document.querySelector('.search-box input').addEventListener('input', function (e) {
    const searchTerm = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('.books-table tbody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
});

//===========================Fungsional Dashboard===============================

// Function to fetch and display books
const API_URL = "http://localhost:8080/books/perpustakaan";

// Common fetch options for API calls
const fetchOptions = {
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    }
};

// Global variables for edit functionality
let editingBookId;

// Simple notification function
function showNotification(message, type) {
    console.log(`[${type.toUpperCase()}] ${message}`);
    alert(message); // For now, use alert since no notification system exists
}

// =============================================
// LOAD BOOKS (GET)
// =============================================
async function loadBooks() {
    console.log("🔄 Loading books from API:", API_URL);

    try {
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        console.log("Status:", response.status);

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
        }

        const books = await response.json();
        console.log("📚 Books loaded:", books);
        console.log("First book structure:", books[0]);

        if (Array.isArray(books) && books.length > 0) {
            displayBooks(books);
            updateStats(books);
            window.books = books; // Store globally for edit functionality
            console.log("✅ Books displayed in table");
        } else {
            console.warn("⚠ API returned empty array.");
        }

    } catch (error) {
        console.error("❌ Failed to load books:", error);
    }
}

// Edit form submission
document.getElementById('editBookForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const updateData = {
        judul: document.getElementById('editJudul').value.trim(),
        pengarang: document.getElementById('editPengarang').value.trim(),
        penerbit: document.getElementById('editPenerbit').value.trim(),
        tahun_terbit: parseInt(document.getElementById('editTahun').value),
        stok: parseInt(document.getElementById('editStok').value),
        kategori: document.getElementById('editKategori').value
    };

    console.log('Submitting edit form with data:', updateData);

    const success = await updateBook(editingBookId, updateData);
    if (success) {
        closeEditModal();
        await loadBooks();
    }
});

// =============================================
// UPDATE STATS CARDS
// =============================================
function updateStats(books) {
    // Total books
    document.querySelector('.stat-card.books .number').textContent = books.length;

    // Unique authors
    const authors = new Set(books.map(book => book.pengarang)).size;
    document.querySelector('.stat-card.authors .number').textContent = authors;

    // Unique publishers
    const publishers = new Set(books.map(book => book.penerbit)).size;
    document.querySelector('.stat-card.publishers .number').textContent = publishers;

    // Available books (assuming all are available for now)
    document.querySelector('.stat-card.available .number').textContent = books.length;
}

// =============================================
// DISPLAY BOOKS IN TABLE
// =============================================
function displayBooks(books) {
    const tbody = document.querySelector('.books-table tbody');
    tbody.innerHTML = '';

    books.forEach((book, index) => {
        console.log(`Book ${index + 1}:`, book); // Debug each book

        const row = document.createElement('tr');
        row.innerHTML = `
    <td>${index + 1}</td>
    <td>${book.judul || 'N/A'}</td>
    <td>${book.pengarang || 'N/A'}</td>
    <td>${book.penerbit || 'N/A'}</td>
    <td style="color: black; ">
        ${book.tahun_terbit || book.tahun || 'N/A'}
    </td>
    <td>${book.stok || '0'}</td>
    <td><span class="status available">Tersedia</span></td>
    <td>
        <div class="action-buttons-table">
            <button class="btn-icon btn-edit" onclick="openEditModal(${book.id_buku})">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-icon btn-delete" onclick="deleteBook(${book.id_buku})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    </td>
`;


        tbody.appendChild(row);
    });
}


// =============================================
// LOAD BOOKS ON PAGE LOAD
// =============================================

// Load books when page loads
document.addEventListener('DOMContentLoaded', async function () {
    console.log('Halaman dimuat, memuat data buku dari API...');
    console.log('Current API_URL:', API_URL);
    alert(' Halaman dimuat, memuat data...');
    await loadBooks();
});

// Add a manual load button for testing
window.manualLoadBooks = async function () {
    console.log('Manual load triggered');
    alert('🔄 Manual load triggered...');
    await loadBooks();
};

//Function untuk hapus data
async function deleteBook(bookId) {
    console.log(" Delete book called with ID:", bookId);
    if (!confirm("Serius ingin hapus data ini??")) {
        console.log(" Delete cancelled by user");
        return;
    }

    console.log("🔄 Attempting to delete book with ID:", bookId);
    console.log("API URL for delete:", `${API_URL}/${bookId}`);

    try {
        console.log("fetchOptions defined?", typeof fetchOptions !== 'undefined');
        const response = await fetch(`${API_URL}/${bookId}`, {
            method: "DELETE",
            ...fetchOptions
        });
        console.log("Delete response status:", response.status);
        console.log("Delete response ok:", response.ok);

        if (response.ok) {
            console.log(" Delete successful");
            showNotification("Data berhasil dihapus", "success");
            // Reload books after successful delete
            await loadBooks();
        }
        else {
            console.log(" Delete failed with status:", response.status);
            showNotification("Gagal menghapus data", 'error');
        }
    } catch (error) {
        console.error(" Delete error:", error);
        showNotification("Gagal terhubung ke API", 'error');
    }
}

async function updateBook(bookId, updateData) {
    console.log("🔄 Updating book ID:", bookId, "with data:", updateData);

    try {
        // Pastikan bookId valid
        if (!bookId || String(bookId).trim() === '') {
        console.error(" Invalid book ID");
        showNotification('ID buku tidak valid', 'error');
        return false;
}


        // Pastikan updateData ada dan valid
        if (!updateData || Object.keys(updateData).length === 0) {
            console.error(" No data to update");
            showNotification('Tidak ada data untuk diupdate', 'error');
            return false;
        }

        // Tergantung struktur API Anda, pilih salah satu format URL:
        // Format 1: Jika API endpoint adalah /books/:id
        // const url = `http://localhost:8080/books/${bookId}`;
        // Format 2: Jika API endpoint langsung /:id
        const url = `${API_URL}/${bookId}`;

        console.log(" Request URL:", url);

        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(updateData)
        });

        console.log(" Update response status:", response.status);
        console.log(" Update response ok:", response.ok);

        if (response.ok) {
            const updatedBook = await response.json();
            console.log(" Update successful:", updatedBook);
            showNotification('Buku berhasil diupdate', 'success');
            return updatedBook; // Kembalikan data yang sudah diupdate
        } else {
            console.log(" Update failed with status:", response.status);

            // Coba parse error sebagai JSON, jika gagal, gunakan text
            let errorMessage = 'Gagal mengupdate buku';
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
                console.log("Error response JSON:", errorData);
            } catch {
                const errorText = await response.text();
                console.log("Error response text:", errorText);
                errorMessage = errorText || errorMessage;
            }

            showNotification(`Gagal mengupdate buku: ${errorMessage}`, 'error');
            return false;
        }
    } catch (error) {
        console.error(' Update error:', error);
        showNotification('Gagal terhubung ke API', 'error');
        return false;
    }
}

async function addBook(bookData) {
    console.log("Adding book with data:", bookData);
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(bookData)
        });

        if (response.ok) {
            showNotification('Buku berhasil ditambahkan', 'success');
            return true;
        } else {
            console.log("Add failed with status:", response.status);
            showNotification('Gagal menambahkan buku', 'error');
            return false;
        }
    } catch (error) {
        console.error('Add error:', error);
        showNotification('Gagal terhubung ke API', 'error');
        return false;
    }
}



