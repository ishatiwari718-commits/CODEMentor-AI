
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Code2, LayoutDashboard, Sparkles, Brain, Bug, Zap,
  BookOpen, Settings, LogOut, Search, Bell, Menu,
  ArrowUpRight, Clock3, Code, Activity, ChevronRight,
  X, User, Save, CheckCircle, SlidersHorizontal,
  Volume2, VolumeX, Trash2, CheckCheck
} from "lucide-react";

import CodeGenerator from "../components/CodeGenerator";
import CodeExplainer from "../components/CodeExplainer";
import SmartTools from "../components/SmartTools";
import "./Dashboard.css";

const DEFAULT_SETTINGS = {
  notifications: true,
  notificationSound: true,
  practiceReminders: true,
  autoSave: true,
  editorFontSize: "14",
};

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

// SETTINGS COMPONENT
function SettingsPanel({ currentUser, onSaveProfile }) {
  const [name, setName] = useState(currentUser?.name || "User");
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage("codementor_settings", {}),
  }));
  const [saved, setSaved] = useState(false);

  const updatePreference = (key, value) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(
      "codementor_settings",
      JSON.stringify(preferences)
    );

    onSaveProfile(name.trim() || "User");
    setSaved(true);
  };

  return (
    <div className="settings-container">
      <div className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <User size={20} />
          </div>
          <div>
            <h2>Profile Settings</h2>
            <p>Manage your account information.</p>
          </div>
        </div>

        <div className="settings-field">
          <label>Display Name</label>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
            placeholder="Enter your name"
          />
        </div>

        <div className="settings-field">
          <label>Email Address</label>
          <input
            value={currentUser?.email || "Email not available"}
            disabled
          />
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <Bell size={20} />
          </div>
          <div>
            <h2>Notification Preferences</h2>
            <p>Customize your notification experience.</p>
          </div>
        </div>

        <label className="settings-toggle">
          <div>
            <strong>Enable Notifications</strong>
            <p>Receive workspace notifications.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.notifications}
            onChange={(e) =>
              updatePreference("notifications", e.target.checked)
            }
          />
        </label>

        <label className="settings-toggle">
          <div>
            <strong>Notification Sound</strong>
            <p>Play a sound when a new notification arrives.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.notificationSound}
            disabled={!preferences.notifications}
            onChange={(e) =>
              updatePreference("notificationSound", e.target.checked)
            }
          />
        </label>

        <label className="settings-toggle">
          <div>
            <strong>Practice Reminders</strong>
            <p>Enable coding practice reminders.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.practiceReminders}
            onChange={(e) =>
              updatePreference("practiceReminders", e.target.checked)
            }
          />
        </label>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-heading-icon">
            <SlidersHorizontal size={20} />
          </div>
          <div>
            <h2>Editor Preferences</h2>
            <p>Customize your coding workspace.</p>
          </div>
        </div>

        <label className="settings-toggle">
          <div>
            <strong>Auto Save Preference</strong>
            <p>Enable your editor auto-save preference.</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.autoSave}
            onChange={(e) =>
              updatePreference("autoSave", e.target.checked)
            }
          />
        </label>

        <div className="settings-field">
          <label>Editor Font Size</label>
          <select
            value={preferences.editorFontSize}
            onChange={(e) =>
              updatePreference("editorFontSize", e.target.value)
            }
          >
            <option value="12">12 px</option>
            <option value="14">14 px</option>
            <option value="16">16 px</option>
            <option value="18">18 px</option>
            <option value="20">20 px</option>
          </select>
        </div>
      </div>

      <div className="settings-save-row">
        <button className="settings-save-button" onClick={handleSave}>
          <Save size={17} />
          Save Changes
        </button>

        {saved && (
          <span className="settings-saved-message">
            <CheckCircle size={16} />
            Settings saved successfully!
          </span>
        )}
      </div>
    </div>
  );
}

// DASHBOARD TOOLS
const tools = [
  {
    title: "AI Code Generator",
    description: "Generate clean code from natural language instructions.",
    icon: Code,
    color: "purple",
    status: "Ready",
  },
  {
    title: "Code Explainer",
    description: "Understand complex code with simple explanations.",
    icon: Brain,
    color: "blue",
    status: "Ready",
  },
  {
    title: "Bug Detector",
    description: "Find errors and get suggestions to fix your code.",
    icon: Bug,
    color: "pink",
    status: "Ready",
  },
  {
    title: "Code Optimizer",
    description: "Improve readability, performance and code quality.",
    icon: Zap,
    color: "orange",
    status: "Ready",
  },
];

export default function Dashboard() {
  const navigate = useNavigate();

  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(() =>
    readStorage("codementor_current_user", null)
  );

  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage("codementor_settings", {}),
  }));

  const [notifications, setNotifications] = useState(() =>
    readStorage("codementor_notifications", [
      {
        id: "welcome",
        title: "Welcome to CODEMentor AI!",
        message: "Your notification center is ready.",
        read: false,
        createdAt: new Date().toISOString(),
      },
    ])
  );

  const [activities, setActivities] = useState(() =>
    readStorage("codementor_activities", [])
  );

  // Save data
  useEffect(() => {
    localStorage.setItem(
      "codementor_notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(
      "codementor_activities",
      JSON.stringify(activities)
    );
  }, [activities]);

  // Notification sound
  const playNotificationSound = useCallback(() => {
    if (!settings.notifications || !settings.notificationSound) return;

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return;

      const audioContext = new AudioContextClass();

      const playTone = (frequency, startTime, duration) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(
          frequency,
          audioContext.currentTime + startTime
        );

        gain.gain.setValueAtTime(
          0.0001,
          audioContext.currentTime + startTime
        );

        gain.gain.exponentialRampToValueAtTime(
          0.12,
          audioContext.currentTime + startTime + 0.02
        );

        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          audioContext.currentTime + startTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(audioContext.currentTime + startTime);
        oscillator.stop(
          audioContext.currentTime + startTime + duration + 0.02
        );
      };

      audioContext.resume().then(() => {
        playTone(660, 0, 0.16);
        playTone(880, 0.18, 0.22);

        window.setTimeout(() => {
          audioContext.close().catch(() => {});
        }, 700);
      });
    } catch (error) {
      console.warn("Notification sound unavailable:", error);
    }
  }, [settings.notifications, settings.notificationSound]);

  // Add a new notification and activity
  const addWorkspaceActivity = useCallback(
    (detail = {}) => {
      const title = detail.title || "Workspace Activity";
      const message = detail.message || "A new workspace action was completed.";
      const type = detail.type || "other";
      const now = new Date().toISOString();

      const activity = {
        id: `${Date.now()}-${Math.random()}`,
        title,
        message,
        type,
        createdAt: now,
      };

      setActivities((previous) => [activity, ...previous].slice(0, 50));

      if (settings.notifications) {
        const notification = {
          id: `${Date.now()}-${Math.random()}`,
          title,
          message,
          read: false,
          createdAt: now,
        };

        setNotifications((previous) =>
          [notification, ...previous].slice(0, 50)
        );

        playNotificationSound();
      }
    },
    [settings.notifications, playNotificationSound]
  );

  // Listen for events from AI tools
  useEffect(() => {
    const handleActivity = (event) => {
      addWorkspaceActivity(event.detail || {});
    };

    window.addEventListener("codementor:activity", handleActivity);

    return () => {
      window.removeEventListener("codementor:activity", handleActivity);
    };
  }, [addWorkspaceActivity]);

  // Sync settings when returning to dashboard
  useEffect(() => {
    const syncSettings = () => {
      setSettings({
        ...DEFAULT_SETTINGS,
        ...readStorage("codementor_settings", {}),
      });
    };

    window.addEventListener("focus", syncSettings);

    return () => window.removeEventListener("focus", syncSettings);
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const userName = currentUser?.name || "User";
  const userInitial = userName.charAt(0).toUpperCase();

  const stats = {
    generations: activities.filter((a) => a.type === "generate").length,
    explanations: activities.filter((a) => a.type === "explain").length,
    issues: activities.filter((a) => a.type === "bug").length,
    total: activities.length,
  };

  const handleLogout = () => {
    localStorage.removeItem("codementor_current_user");
    navigate("/login", { replace: true });
  };

  const handleSaveProfile = (newName) => {
    const updatedUser = {
      ...(currentUser || {}),
      name: newName,
    };

    localStorage.setItem(
      "codementor_current_user",
      JSON.stringify(updatedUser)
    );

    setCurrentUser(updatedUser);
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Code Generator", icon: Sparkles },
    { name: "Code Explainer", icon: Brain },
    { name: "Bug Detector", icon: Bug },
    { name: "Code Optimizer", icon: Zap },
    { name: "Practice Questions", icon: BookOpen },
  ];

  const selectedTool = tools.find((tool) => tool.title === active);

  const filteredTools = tools.filter((tool) =>
    tool.title.toLowerCase().includes(search.toLowerCase())
  );

  const renderWorkspace = () => {
    if (active === "AI Code Generator") return <CodeGenerator />;
    if (active === "Code Explainer") return <CodeExplainer />;
    if (active === "Bug Detector") return <SmartTools mode="bug" />;
    if (active === "Code Optimizer") return <SmartTools mode="optimize" />;
    if (active === "Practice Questions") return <SmartTools mode="practice" />;

    if (active === "Settings") {
      return (
        <SettingsPanel
          currentUser={currentUser}
          onSaveProfile={handleSaveProfile}
        />
      );
    }

    return (
      <div className="workspace-placeholder">
        <div className="large-tool-icon">
          <Sparkles size={32} />
        </div>
        <h2>{active} Workspace</h2>
        <p>This feature is under development.</p>
        <span className="soon-status">Under development</span>
      </div>
    );
  };

  return (
    <div className="dashboard-layout">
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <Link to="/dashboard" className="dashboard-brand">
          <span className="dashboard-brand-icon">
            <Code2 size={23} />
          </span>
          <span>
            CODE<span>Mentor</span> AI
          </span>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`sidebar-link ${
                  active === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActive(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {active === item.name && (
                  <span className="active-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <p className="sidebar-label">PREFERENCES</p>

          <button
            className={`sidebar-link ${
              active === "Settings" ? "active" : ""
            }`}
            onClick={() => {
              setActive("Settings");
              setSidebarOpen(false);
            }}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="sidebar-link logout-link"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Sign Out</span>
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">{userInitial}</div>
            <div>
              <strong>{userName}</strong>
              <small>Free Plan</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="breadcrumb">
            Workspace
            <ChevronRight size={15} />
            <strong>{active}</strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search tools..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
                <kbd>Ctrl K</kbd>
            </div>

            <div className="notification-wrapper">
              <button
                className="icon-button notification-button"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="notification-panel">
                  <div className="notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>{unreadCount} unread notifications</p>
                    </div>
                    <button
                      className="notification-close"
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Close notifications"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="notification-actions">
                    <button onClick={markAllAsRead}>
                      <CheckCheck size={14} />
                      Mark all as read
                    </button>
                    <button onClick={clearNotifications}>
                      <Trash2 size={14} />
                      Clear all
                    </button>
                  </div>

                  <div className="notification-list">
                    {notifications.length > 0 ? (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          role="button"
                          tabIndex={0}
                          className={`notification-item ${
                            item.read ? "read" : "unread"
                          }`}
                          onClick={() => markAsRead(item.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") markAsRead(item.id);
                          }}
                        >
                          <div className="notification-icon">
                            <Bell size={17} />
                          </div>
                          <div className="notification-details">
                            <strong>{item.title}</strong>
                            <p>{item.message}</p>
                            <small>
                              {new Date(item.createdAt).toLocaleString()}
                            </small>
                          </div>
                          {!item.read && (
                            <span className="unread-indicator" />
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="notification-empty">
                        <Bell size={30} />
                        <strong>All caught up!</strong>
                        <p>No notifications available.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="topbar-avatar">{userInitial}</div>
          </div>
        </header>

        <div className="dashboard-content">
          {active === "Dashboard" ? (
            <>
              <section className="welcome-section">
                <div>
                  <span className="eyebrow">
                    <Sparkles size={14} />
                    AI DEVELOPMENT STUDIO
                  </span>
                  <h1>
                    Welcome back, <span>{userName}.</span>
                  </h1>
                  <p>
                    Build smarter, understand faster, and write better code
                    with AI.
                  </p>
                </div>
                <div className="welcome-decoration">
                  <Code2 size={78} strokeWidth={1.2} />
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple">
                    <Code2 size={20} />
                  </div>
                  <span>Code Generations</span>
                  <strong>{stats.generations}</strong>
                  <small>Your generated code</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <Brain size={20} />
                  </div>
                  <span>Code Explanations</span>
                  <strong>{stats.explanations}</strong>
                  <small>Your learning progress</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon pink">
                    <Bug size={20} />
                  </div>
                  <span>Issues Detected</span>
                  <strong>{stats.issues}</strong>
                  <small>Issues detected by Bug Detector</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">
                    <Activity size={20} />
                  </div>
                  <span>Workspace Activity</span>
                  <strong>{stats.total}</strong>
                  <small>Total recorded activities</small>
                </div>
              </section>

              <section className="section-heading">
                <div>
                  <h2>AI Development Tools</h2>
                  <p>
                    Everything you need to become a better developer.
                  </p>
                </div>
                <span className="tools-count">
                  {filteredTools.length} TOOLS
                </span>
              </section>

              <section className="tools-grid">
                {filteredTools.map((tool) => {
                  const Icon = tool.icon;

                  return (
                    <button
                      className="tool-card"
                      key={tool.title}
                      onClick={() => setActive(tool.title)}
                    >
                      <div className={`tool-icon ${tool.color}`}>
                        <Icon size={23} />
                      </div>
                      <div className="tool-card-heading">
                        <h3>{tool.title}</h3>
                        <ArrowUpRight size={18} />
                      </div>
                      <p>{tool.description}</p>
                      <div className="tool-card-footer">
                        <span className="ready-status">{tool.status}</span>
                        <span className="open-tool">
                          Open tool <ChevronRight size={14} />
                        </span>
                      </div>
                    </button>
                  );
                })}

                {filteredTools.length === 0 && (
                  <p>No matching tools found.</p>
                )}
              </section>

              <section className="bottom-grid">
                <div className="activity-card">
                  <div className="section-heading compact">
                    <div>
                      <h2>Recent Activity</h2>
                      <p>Your latest workspace updates</p>
                    </div>
                    <Clock3 size={19} />
                  </div>

                  {activities.length > 0 ? (
                    <div className="recent-activity-list">
                      {activities.slice(0, 6).map((item) => (
                        <div className="recent-activity-item" key={item.id}>
                          <div className="recent-activity-icon">
                            <Activity size={17} />
                          </div>
                          <div>
                            <strong>{item.title}</strong>
                            <p>{item.message}</p>
                            <small>
                              {new Date(item.createdAt).toLocaleString()}
                            </small>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-activity">
                      <div className="empty-icon">
                        <Activity size={24} />
                      </div>
                      <strong>No activity yet</strong>
                      <p>
                        Start using an AI tool to see your activity here.
                      </p>
                    </div>
                  )}
                </div>

                <div className="tip-card">
                  <div className="tip-icon">
                    <Sparkles size={21} />
                  </div>
                  <span className="eyebrow">QUICK TIP</span>
                  <h3>Think it. Describe it. Generate it.</h3>
                  <p>
                    Write a clear prompt with your programming language,
                    expected output and requirements for better AI-generated
                    code.
                  </p>
                  <button
                    onClick={() => setActive("AI Code Generator")}
                  >
                    Try AI Code Generator
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </section>
            </>
          ) : (
            <section className="tool-workspace">
              <span className="eyebrow">
                <Sparkles size={14} />
                CODEMENTOR AI WORKSPACE
              </span>

              <h1>{active}</h1>

              <p className="workspace-description">
                {selectedTool?.description ||
                  "Manage your CODEMentor AI workspace preferences."}
              </p>

              {renderWorkspace()}

              <button
                className="back-dashboard"
                onClick={() => setActive("Dashboard")}
              >
                Back to Dashboard
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
