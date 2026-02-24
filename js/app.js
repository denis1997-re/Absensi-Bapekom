const URL_SCRIPT = "https://script.google.com/macros/s/AKfycbwmY2Jc7i0YrG0pAPzsepvjo6ETnKtL_aA7tkklEaNQ74THdlvaQtQ_jvVnfs7m8Bx0Og/exec";

let fotoBase64 = "";
let lokasiText = "";

// 1. Ambil Akses Kamera dengan pengecekan lebih baik
navigator.mediaDevices.getUserMedia({ 
    video: { facingMode: "user" } // Mengutamakan kamera depan untuk selfie
})
  .then(stream => { 
      document.getElementById("video").srcObject = stream; 
  })
  .catch((err) => {
      console.error(err);
      alert("PENTING: Izin kamera ditolak atau tidak tersedia. Anda tidak akan bisa melakukan presensi tanpa kamera.");
      document.getElementById("msg").innerText = "Error: Kamera harus diizinkan!";
  });

// 2. Fungsi Ambil Foto dengan Feedback Visual
function ambilFoto() {
  const video = document.getElementById("video");
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    
    // Simpan foto
    fotoBase64 = canvas.toDataURL("image/jpeg", 0.5);
    
    // Memberikan tanda sukses agar user tahu foto sudah tersimpan
    const btnCapture = document.querySelector(".btn-capture");
    btnCapture.style.background = "#27ae60"; // Berubah jadi hijau
    btnCapture.innerText = "✅ Foto Berhasil Diambil";
    
    alert("Foto selfie berhasil ditangkap!");
  } else {
    alert("Kamera belum siap, tunggu sebentar.");
  }
}

// 3. Fungsi Lokasi dengan Timeout (agar tidak loading selamanya)
function ambilLokasi() {
  return new Promise(resolve => {
    if (!navigator.geolocation) {
      lokasiText = "GPS tidak didukung browser";
      resolve();
    }
    
    navigator.geolocation.getCurrentPosition(
      pos => {
        lokasiText = `${pos.coords.latitude}, ${pos.coords.longitude}`;
        resolve();
      }, 
      () => {
        lokasiText = "Lokasi tidak diizinkan";
        resolve();
      },
      { timeout: 10000 } // Maksimal nunggu GPS 10 detik
    );
  });
}

// 4. Fungsi Kirim Data dengan Validasi Ketat
async function kirimPresensi() {
  const nama = document.getElementById("nama").value;
  const jabatan = document.getElementById("jabatan").value;
  const status = document.getElementById("status").value;
  const catatan = document.getElementById("catatan").value;

  // --- VALIDASI DIPERTEGAS ---
  if (!nama.trim()) {
    alert("KESALAHAN: Nama lengkap harus diisi!");
    return;
  }
  
  if (!jabatan) {
    alert("KESALAHAN: Pilih jabatan Anda!");
    return;
  }

  if (!fotoBase64) {
    alert("⚠️ FOTO WAJIB DIAMBIL!\nSilakan klik tombol 'Ambil Foto' terlebih dahulu.");
    // Scroll otomatis ke area kamera agar user sadar
    document.getElementById("video").scrollIntoView({ behavior: "smooth" });
    return;
  }
  // ---------------------------

  const msgLabel = document.getElementById("msg");
  msgLabel.innerText = "⏳ Sedang memproses lokasi & mengirim data...";
  msgLabel.style.color = "#2980b9";

  await ambilLokasi();

  const payload = {
    nama: nama,
    jabatan: jabatan,
    status: status,
    catatan: catatan,
    lokasi: lokasiText,
    foto: fotoBase64
  };

  try {
    const response = await fetch(URL_SCRIPT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    });

    msgLabel.innerText = "Presensi Berhasil Terkirim! ✅";
    msgLabel.style.color = "#27ae60";
    alert("Terima kasih, presensi Anda sudah tersimpan di sistem.");
    
    // Reset form setelah sukses
    fotoBase64 = "";
    document.getElementById("catatan").value = "";
    const btnCapture = document.querySelector(".btn-capture");
    btnCapture.style.background = ""; // Reset warna tombol foto
    btnCapture.innerText = "📸 Ambil Foto Lagi";
    
  } catch (err) {
    msgLabel.innerText = "Gagal kirim data ❌ Hubungi admin.";
    msgLabel.style.color = "#e74c3c";
    console.error(err);
  }
}