
(function () {
  const form = document.getElementById("bookingForm");
  const toast = document.getElementById("toast");
  const confirmModal = document.getElementById("confirmModal");
  const confirmMessage = document.getElementById("confirmMessage");
  const closeConfirm = document.getElementById("closeConfirm");
  const viewAppointments = document.getElementById("viewAppointments");

  // Show toast
  function showToast(text, ms = 2500) {
    if (!toast) return;
    toast.textContent = text;
    toast.style.display = "block";
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      toast.style.display = "none";
    }, ms);
  }

  // Show modal
  function showModal(text) {
    if (!confirmModal || !confirmMessage) return;
    confirmMessage.textContent = text;
    confirmModal.style.display = "flex";
    confirmModal.setAttribute("aria-hidden", "false");
  }

  // Hide modal
  function hideModal() {
    if (!confirmModal) return;
    confirmModal.style.display = "none";
    confirmModal.setAttribute("aria-hidden", "true");
  }

  // Save appointment into localStorage
  function saveAppointment(obj) {
    const key = "appointments";
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    arr.push(obj);
    localStorage.setItem(key, JSON.stringify(arr));
  }

  // guard: form might not exist on other pages
  if (form) {
    // Form Submit
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const formData = new FormData(form);

      const appointment = {
        id: "apt_" + Date.now(),
        firstName: (formData.get("firstName") || "").trim(),
        lastName: (formData.get("lastName") || "").trim(),
        address: (formData.get("address") || "").trim(),
        phone: (formData.get("phone") || "").trim(),
        date: formData.get("date") || "",
        time: formData.get("time") || "",
        createdAt: new Date().toISOString(),
      };

      if (!appointment.firstName || !appointment.phone || !appointment.date || !appointment.time) {
        showToast("Please fill required fields");
        return;
      }

      saveAppointment(appointment);

      showToast("Appointment booked successfully!");
      showModal(
        `Hi ${appointment.firstName}, your appointment is set for ${appointment.date} at ${appointment.time}.`
      );

      sessionStorage.setItem("lastBookingId", appointment.id);

      form.reset();
    });
  }

  // Modal buttons (only attach if present)
  if (closeConfirm) closeConfirm.addEventListener("click", hideModal);

  if (viewAppointments) {
    viewAppointments.addEventListener("click", function () {
      hideModal();
      window.location.href = "appointments.html";
    });
  }

  // Show last booking toast on page load
  window.addEventListener("load", function () {
    const lastId = sessionStorage.getItem("lastBookingId");

    if (lastId) {
      const raw = localStorage.getItem("appointments");
      if (raw) {
        try {
          const arr = JSON.parse(raw);
          const apt = arr.find((a) => a.id === lastId);

          if (apt) {
            showToast(`Recent booking: ${apt.date} ${apt.time} — ${apt.firstName}`);
          }
        } catch (err) {
          // ignore JSON parse errors
          console.error(err);
        }
      }

      sessionStorage.removeItem("lastBookingId");
    }
  });
})();
