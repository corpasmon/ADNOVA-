// Cabecera: cambia de aspecto cuando la página baja un poco
window.addEventListener("scroll", function () {
  var cabecera = document.querySelector(".cabecera");
  if (window.scrollY > 10) {
    cabecera.classList.add("con-scroll");
  } else {
    cabecera.classList.remove("con-scroll");
  }
});

function googleTranslateElementInit() {
  new google.translate.TranslateElement(
    { pageLanguage: "es", includedLanguages: "es,en,ca" },
    "traductor-google"
  );
}

document.addEventListener("DOMContentLoaded", function () {
  var selector = document.getElementById("elegir-idioma");
  if (!selector) {
    return;
  }

  var guardada = document.cookie.match(/googtrans=\/es\/(\w+)/);
  selector.value = guardada ? guardada[1] : "es";

  selector.addEventListener("change", function () {
    document.cookie = "googtrans=/es/" + selector.value + "; path=/";
    location.reload();
  });

  var caja = document.createElement("div");
  caja.id = "traductor-google";
  document.body.appendChild(caja);

  var guion = document.createElement("script");
  guion.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  document.body.appendChild(guion);
});
