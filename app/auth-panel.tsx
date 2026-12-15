"use client";

import { Icon } from "@/components/ui/icon";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

const tabs = [
  { view: "login", label: "Войти", icon: "lock" },
  { view: "register", label: "Регистрация", icon: "user" },
] as const;

type AuthTab = (typeof tabs)[number]["view"];
export type AuthView = AuthTab | "forgot";

const copy: Record<AuthView, { title: string; description: string; submit: string }> = {
  login: {
    title: "С возвращением",
    description: "Продолжай слушать с того места, где остановился.",
    submit: "Войти",
  },
  register: {
    title: "Начни слушать",
    description: "Создай профиль и собирай музыку под своё настроение.",
    submit: "Создать аккаунт",
  },
  forgot: {
    title: "Восстановить пароль",
    description: "Укажи почту, привязанную к твоему аккаунту.",
    submit: "Отправить ссылку",
  },
};

const previewFeedback: Record<AuthView, string> = {
  login: "Вход в аккаунт пока недоступен в этом предпросмотре.",
  register: "Создание аккаунта пока недоступно в этом предпросмотре.",
  forgot: "Отправка письма пока недоступна в этом предпросмотре.",
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {visible ? (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.7 5.2A9 9 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-2.4 3.3M6.2 6.2C4.1 7.7 3 10 3 12c0 0 3.5 7 9 7 1.2 0 2.3-.3 3.3-.7" />
        </>
      ) : (
        <>
          <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
          <circle cx="12" cy="12" r="2.7" />
        </>
      )}
    </svg>
  );
}

export default function AuthPanel({ initialView = "login" }: { initialView?: AuthView }) {
  const [view, setView] = useState<AuthView>(initialView);
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const slotRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabRefs = useRef<Record<AuthTab, HTMLButtonElement | null>>({ login: null, register: null });
  const focusHeading = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const slot = slotRef.current;
    const body = bodyRef.current;
    if (!slot || !body) return;

    const measure = () => {
      slot.style.height = `${body.getBoundingClientRect().height}px`;
    };

    measure();
    if (focusHeading.current) {
      focusHeading.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(body);
    return () => observer.disconnect();
  }, [view, submitted]);

  function changeView(nextView: AuthView, moveFocus = true) {
    if (view === nextView && !submitted) return;
    focusHeading.current = moveFocus;
    setView(nextView);
    setSubmitted(false);
    setShowPassword(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    focusHeading.current = true;
    setShowPassword(false);
    setSubmitted(true);
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, tab: AuthTab) {
    let nextTab: AuthTab;
    switch (event.key) {
      case "Home":
        nextTab = "login";
        break;
      case "End":
        nextTab = "register";
        break;
      case "ArrowLeft":
      case "ArrowRight":
        nextTab = tab === "login" ? "register" : "login";
        break;
      default:
        return;
    }
    event.preventDefault();
    changeView(nextTab, false);
    tabRefs.current[nextTab]?.focus({ preventScroll: true });
  }

  const recovery = view === "forgot";
  const passwordId = `auth-password-${view}`;

  return (
    <section className="auth-card" id="auth" aria-label="Вход и регистрация в Moonwave">
      <div className="auth-content-slot" ref={slotRef}>
        <div className="auth-card-body" ref={bodyRef}>
          {!submitted && (recovery ? (
            <button className="auth-back" type="button" onClick={() => changeView("login")}>
              <Icon name="arrow" size={17} />
              Ко входу
            </button>
          ) : (
            <div className="auth-tabs" data-active={view} role="tablist" aria-label="Вход или регистрация">
              {tabs.map((tab) => (
                <button
                  key={tab.view}
                  ref={(node) => { tabRefs.current[tab.view] = node; }}
                  id={`auth-tab-${tab.view}`}
                  type="button"
                  role="tab"
                  aria-selected={view === tab.view}
                  aria-controls="auth-view-panel"
                  tabIndex={view === tab.view ? 0 : -1}
                  onClick={() => changeView(tab.view, false)}
                  onKeyDown={(event) => navigateTabs(event, tab.view)}
                >
                  <Icon name={tab.icon} size={17} />
                  {tab.label}
                </button>
              ))}
            </div>
          ))}

          {submitted ? (
            <div className="auth-screen auth-feedback" key="feedback" role="status">
              <div className="auth-heading">
                <h1 ref={headingRef} tabIndex={-1}>Режим предпросмотра</h1>
                <p>{previewFeedback[view]}</p>
              </div>
              <button className="auth-back" type="button" onClick={() => changeView(recovery ? "login" : view)}>
                <Icon name="arrow" size={17} />
                Вернуться
              </button>
            </div>
          ) : (
            <div
              key={view}
              id="auth-view-panel"
              className="auth-screen"
              role={recovery ? undefined : "tabpanel"}
              aria-labelledby={recovery ? undefined : `auth-tab-${view}`}
            >
              <div className="auth-heading">
                <h1 ref={headingRef} tabIndex={-1}>{copy[view].title}</h1>
                <p>{copy[view].description}</p>
              </div>

              <form className="auth-form" method="post" onSubmit={handleSubmit}>
                {view === "register" && (
                  <label className="field">
                    <span>Имя</span>
                    <input name="name" type="text" autoComplete="name" placeholder="Как к тебе обращаться?" required />
                  </label>
                )}

                <label className="field">
                  <span>Электронная почта</span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    autoCapitalize="none"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>

                {!recovery && (
                  <div className="field">
                    <label htmlFor={passwordId}>Пароль</label>
                    <div className="password-wrap">
                      <input
                        id={passwordId}
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={view === "login" ? "current-password" : "new-password"}
                        placeholder="Не менее 8 символов"
                        minLength={8}
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                        aria-controls={passwordId}
                      >
                        <EyeIcon visible={showPassword} />
                      </button>
                    </div>
                  </div>
                )}

                {view === "login" && (
                  <div className="form-options">
                    <label className="remember">
                      <input type="checkbox" name="remember" />
                      <span aria-hidden="true" />
                      Запомнить меня
                    </label>
                    <button type="button" className="text-button" onClick={() => changeView("forgot")}>Забыли пароль?</button>
                  </div>
                )}

                {view === "register" && (
                  <label className="remember">
                    <input type="checkbox" name="terms" required />
                    <span aria-hidden="true" />
                    Я принимаю условия использования
                  </label>
                )}

                <button className="submit-button" type="submit">
                  {copy[view].submit}
                  <Icon name="arrow" size={21} />
                </button>
              </form>

              {!recovery && (
                <div className="auth-footer">
                  {view === "login"
                    ? <p>Нет аккаунта? <button type="button" onClick={() => changeView("register")}>Зарегистрироваться</button></p>
                    : <p>Уже есть аккаунт? <button type="button" onClick={() => changeView("login")}>Войти</button></p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
