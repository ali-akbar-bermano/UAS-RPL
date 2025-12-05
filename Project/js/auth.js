function getUsers() {
  const users = localStorage.getItem("tiktok_users");
  return users ? JSON.parse(users) : [];
}

function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem("tiktok_users", JSON.stringify(users));
}

// GLOBAL VARIABLES & UTILS

let currentOTP = null;

function generateRandomOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// LOGIKA TAMPILAN (UI SWITCHING)

// 1. Pindah Tab (Telepon <-> Email)
function switchTab(tab) {
  const phoneSec = document.getElementById("phone-section");
  const emailSec = document.getElementById("email-section");
  const tabPhone = document.getElementById("tab-phone");
  const tabEmail = document.getElementById("tab-email");

  if (tab === "phone") {
    phoneSec.classList.remove("hidden");
    emailSec.classList.add("hidden");

    tabPhone.classList.add("border-black", "text-black");
    tabPhone.classList.remove("border-transparent", "text-gray-400");
    tabEmail.classList.add("border-transparent", "text-gray-400");
    tabEmail.classList.remove("border-black", "text-black");
  } else {
    phoneSec.classList.add("hidden");
    emailSec.classList.remove("hidden");

    tabEmail.classList.add("border-black", "text-black");
    tabEmail.classList.remove("border-transparent", "text-gray-400");
    tabPhone.classList.add("border-transparent", "text-gray-400");
    tabPhone.classList.remove("border-black", "text-black");
  }
}

// 2. Ganti Mode di Tab Telepon (Password <-> SMS)
function togglePhoneMethod(e) {
  e.preventDefault();
  const passField = document.getElementById("field-phone-password");
  const otpField = document.getElementById("field-phone-otp");
  const toggleText = document.getElementById("toggle-phone-text");

  const isPasswordMode = !passField.classList.contains("hidden");

  if (isPasswordMode) {
    passField.classList.add("hidden");
    otpField.classList.remove("hidden");
    toggleText.innerText = "Log in dengan kata sandi";
  } else {
    passField.classList.remove("hidden");
    otpField.classList.add("hidden");
    toggleText.innerText = "Log in dengan kode SMS";
  }
}

// 3. Ganti Mode di Tab Email (Password <-> OTP) -- FITUR BARU
function toggleEmailMethod(e) {
  e.preventDefault();
  const passField = document.getElementById("field-email-password");
  const otpField = document.getElementById("field-email-otp");
  const toggleText = document.getElementById("toggle-email-text");

  const isPasswordMode = !passField.classList.contains("hidden");

  if (isPasswordMode) {
    passField.classList.add("hidden");
    otpField.classList.remove("hidden");
    toggleText.innerText = "Log in dengan kata sandi";
  } else {
    passField.classList.remove("hidden");
    otpField.classList.add("hidden");
    toggleText.innerText = "Log in dengan kode OTP";
  }
}
// LOGIKA OTP (Generic)

// Kirim OTP Login
function sendLoginOTP(type) {
  let inputVal = "";
  let btnId = "";

  if (type === "phone") {
    inputVal = document.getElementById("phone").value;
    btnId = "btn-send-code-phone";
    if (!inputVal) {
      alert("Masukkan nomor telepon!");
      return;
    }
  } else {
    inputVal = document.getElementById("email").value;
    btnId = "btn-send-code-email";
    if (!inputVal) {
      alert("Masukkan email!");
      return;
    }
  }

  // Generate OTP
  currentOTP = generateRandomOTP();
  const btn = document.getElementById(btnId);

  // Simulasi Kirim
  alert(`[LOGIN OTP] Kode untuk ${inputVal}: ${currentOTP}`);

  // Countdown
  btn.disabled = true;
  btn.classList.add("text-gray-300");
  let timeLeft = 30;
  btn.innerText = `Kirim ulang (${timeLeft}s)`;

  const timer = setInterval(() => {
    timeLeft--;
    btn.innerText = `Kirim ulang (${timeLeft}s)`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      btn.disabled = false;
      btn.classList.remove("text-gray-300");
      btn.innerText = "Kirim Kode";
    }
  }, 1000);
}

// Kirim OTP Signup
function sendSignupOTP() {
  const contact = document.getElementById("signup-contact").value;
  const btn = document.getElementById("btn-signup-otp");

  if (!contact) {
    alert("Isi Nomor Telepon atau Email!");
    return;
  }

  // Validasi sederhana tipe input saat minta OTP
  if (!contact.includes("@")) {
    // Anggap ini telepon
    if (contact.length > 12) {
      alert("Nomor telepon maksimal 12 karakter!");
      return;
    }
  }

  currentOTP = generateRandomOTP();
  alert(`[SIGNUP] Kode Verifikasi: ${currentOTP}`);

  btn.disabled = true;
  let timeLeft = 30;
  btn.innerText = `Kirim ulang (${timeLeft}s)`;

  const timer = setInterval(() => {
    timeLeft--;
    btn.innerText = `Kirim ulang (${timeLeft}s)`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      btn.disabled = false;
      btn.innerText = "Kirim Kode";
    }
  }, 1000);
}
// LOGIKA HANDLE SUBMIT

function handleSignup(event) {
  event.preventDefault();

  const contact = document.getElementById("signup-contact").value;
  const inputOtp = document.getElementById("signup-otp").value;
  const password = document.getElementById("signup-password").value;

  if (!contact || !inputOtp || !password) {
    alert("Semua data wajib diisi!");
    return;
  }

  // A. Tentukan Tipe Akun (Phone vs Email)
  let accountType = "";
  if (contact.includes("@")) {
    accountType = "email";
  } else {
    accountType = "phone";
    // Validasi Telepon Max 12 Karakter
    if (contact.length > 12) {
      alert("Nomor telepon tidak boleh lebih dari 12 karakter!");
      return;
    }
    // Validasi harus angka
    if (!/^\d+$/.test(contact)) {
      alert("Nomor telepon hanya boleh berisi angka!");
      return;
    }
  }

  // B. Validasi Password Min 8 Char
  if (password.length < 8) {
    alert("Kata sandi terlalu pendek! Minimal 8 karakter.");
    return;
  }

  // C. Validasi OTP
  if (inputOtp !== currentOTP) {
    alert("Kode OTP salah!");
    return;
  }

  // D. Cek Duplikat
  const users = getUsers();
  if (users.find((u) => u.contact === contact)) {
    alert("Akun sudah terdaftar!");
    return;
  }

  // E. Simpan User beserta Tipenya
  saveUser({
    contact: contact,
    password: password,
    type: accountType, // 'email' atau 'phone'
  });

  alert("Pendaftaran Berhasil! Silakan login.");
  window.location.href = "index.html";
}

function handleLogin(event) {
  event.preventDefault();

  const users = getUsers();
  const isPhoneTab = !document
    .getElementById("phone-section")
    .classList.contains("hidden");

  // LOGIKA TAB TELEPON
  if (isPhoneTab) {
    const phone = document.getElementById("phone").value;

    // Cari user berdasarkan kontak
    const user = users.find((u) => u.contact === phone);

    // VALIDASI KETAT: Jika user ada tapi tipenya 'email', tolak di tab ini
    if (user && user.type !== "phone") {
      alert("Email terdeteksi. Silakan login menggunakan Tab Email.");
      return;
    }

    const isPasswordMode = !document
      .getElementById("field-phone-password")
      .classList.contains("hidden");

    if (isPasswordMode) {
      // Login Phone + Password
      const passInput = document.getElementById("phone-password-input").value;
      if (user && user.password === passInput) {
        alert("Login Berhasil!");
        window.location.href = "landing.html";
      } else {
        alert("Nomor telepon atau kata sandi salah / belum terdaftar.");
      }
    } else {
      // Login Phone + OTP
      const otpInput = document.getElementById("otp-code-phone").value;
      if (otpInput !== currentOTP) {
        alert("Kode OTP Salah!");
        return;
      }
      if (user) {
        alert("Login Berhasil (via SMS)!");
        window.location.href = "landing.html";
      } else {
        alert("Nomor belum terdaftar.");
      }
    }

    // LOGIKA TAB EMAIL
  } else {
    const email = document.getElementById("email").value;

    // Cari user
    const user = users.find((u) => u.contact === email);

    // VALIDASI KETAT: Jika user ada tapi tipenya 'phone', tolak di tab ini
    if (user && user.type !== "email") {
      alert("Ini adalah nomor telepon. Silakan login menggunakan Tab Telepon.");
      return;
    }

    const isPasswordMode = !document
      .getElementById("field-email-password")
      .classList.contains("hidden");

    if (isPasswordMode) {
      // Login Email + Password
      const pass = document.getElementById("password-email-input").value;
      if (user && user.password === pass) {
        alert("Login Berhasil!");
        window.location.href = "landing.html";
      } else {
        alert("Email atau kata sandi salah / belum terdaftar.");
      }
    } else {
      // Login Email + OTP (FITUR BARU)
      const otpInput = document.getElementById("otp-code-email").value;
      if (otpInput !== currentOTP) {
        alert("Kode OTP Salah!");
        return;
      }
      if (user) {
        alert("Login Berhasil (via Email OTP)!");
        window.location.href = "landing.html";
      } else {
        alert("Email belum terdaftar.");
      }
    }
  }
}
