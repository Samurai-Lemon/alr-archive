// The sign-up box on the Newsletter page. Kit answers { status: "success" | "quarantined" | "failed" }.
// "quarantined" means it wants the person to prove they aren't a robot, on a page of its own (url).
document.addEventListener("nav", () => {
  const form = document.getElementById("alr-news-form") as HTMLFormElement | null
  if (!form) return
  const input = form.querySelector("input")!
  const button = form.querySelector("button")!
  const note = document.getElementById("alr-news-note")!
  const done = document.getElementById("alr-news-done")!

  const say = (text: string, bad = false) => {
    note.textContent = text
    note.classList.toggle("is-bad", bad)
    input.setAttribute("aria-invalid", String(bad))
  }
  const finish = (title: string, text: string) => {
    done.querySelector("strong")!.textContent = title
    done.querySelector("span")!.textContent = text
    form.hidden = true
    done.hidden = false
  }

  // Kit sends people back here after they click the link in the email.
  if (new URLSearchParams(location.search).has("confirmed")) {
    finish("You’re on the list", "Your email is confirmed. The next issue will come to your inbox.")
    return
  }

  form.noValidate = true
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (button.disabled) return
    input.value = input.value.trim()
    if (!input.value || !input.checkValidity()) {
      say(input.value ? "That doesn’t look like an email address. Check it and try again." : "Type your email address first.", true)
      input.focus()
      return
    }
    button.disabled = true
    say("Signing you up…")
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      const answer = await res.json()
      if (answer.status === "quarantined" && /^https:\/\/([\w-]+\.)*(kit|convertkit)\.com\//.test(answer.url ?? "")) {
        location.href = answer.url
        return
      }
      if (answer.status === "success") {
        finish("Check your inbox", "We sent you a link. Click it to confirm, and you’re on the list. If it isn’t there in a few minutes, look in spam.")
        done.focus()
        return
      }
      const fields: string[] = answer.errors?.fields ?? []
      say(fields.includes("email_address") ? "That email address wasn’t accepted. Check it and try again." : "That didn’t go through. Try again in a moment.", true)
    } catch {
      say("That didn’t go through. Try again in a moment.", true)
    } finally {
      button.disabled = false
    }
  }
})
