// PWA niezależne od inicjalizacji Firebase, również gdy CDN jest niedostępny.
    (() => {
      const button = document.getElementById("installNaukaPRO");
      const help = document.getElementById("appInstallHelp");
      let installPrompt = null, installed = false;
      const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
      const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
      function updateInstallState() {
        if (!button || !help) return;
        button.textContent = installPrompt ? "Zainstaluj NaukaPRO" : "Jak zainstalować aplikację?";
        if (installed || isStandalone()) {
          button.hidden = true;
          help.textContent = "NaukaPRO jest już zainstalowana.";
        } else if (installPrompt) {
          button.hidden = false;
          help.textContent = "Możesz dodać NaukaPRO bezpośrednio do ekranu głównego.";
        } else if (isIOS) {
          button.hidden = false;
          help.textContent = "Na iPhonie i iPadzie użyj Udostępnij → Dodaj do ekranu początkowego.";
        } else {
          button.hidden = false;
          help.textContent = "Jeśli przeglądarka obsługuje instalację, znajdziesz ją również w menu przeglądarki.";
        }
      }
      window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        installPrompt = event;
        updateInstallState();
      });
      window.addEventListener("appinstalled", () => { installed = true; installPrompt = null; updateInstallState(); });
      button?.addEventListener("click", async () => {
        if (isStandalone()) return;
        if (installPrompt) {
          const prompt = installPrompt;
          installPrompt = null;
          try { await prompt.prompt(); await prompt.userChoice; } catch (_) {}
          updateInstallState();
          return;
        }
        help.textContent = isIOS
          ? "Safari: stuknij Udostępnij → Dodaj do ekranu początkowego."
          : "Otwórz menu przeglądarki (⋮) i wybierz Zainstaluj aplikację lub Dodaj do ekranu głównego. Jeśli nie ma takiej opcji, spróbuj w Chrome.";
      });
      updateInstallState();
      if ("serviceWorker" in navigator && window.isSecureContext) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("./sw.js", { scope: "./" })
            .catch((error) => console.warn("NaukaPRO: rejestracja Service Workera nie powiodła się", error));
        });
      }
    })();
