import { useEffect, useRef, useState } from "react";
import {
  ActionIcon,
  AppShell,
  Avatar,
  Badge,
  Box,
  Button,
  Center,
  Divider,
  Group,
  NavLink,
  Paper,
  PasswordInput,
  ScrollArea,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { IconLogout, IconPlus, IconSend } from "@tabler/icons-react";

const API = "http://localhost:8000";
const WS = "ws://localhost:8000";

interface User {
  user_id: number;
  username: string;
}

interface Room {
  id: number;
  name: string;
}

interface Message {
  id: number;
  room_id: number;
  user_id: number;
  username: string;
  body: string;
  created_at: string;
}

type AuthMode = "login" | "register";

interface LoginProps {
  onLogin: (user: User) => void;
}

function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("register");
  const [err, setErr] = useState("");

  const submit = async () => {
    console.log("submitting", mode, username, password);
    const res = await fetch(API + "/" + mode, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.error) {
      setErr(data.error);
      return;
    }
    localStorage.setItem("user_id", String(data.user_id));
    localStorage.setItem("username", data.username);
    onLogin({ user_id: data.user_id, username: data.username });
  };

  return (
    <Center style={{ height: "100vh" }}>
      <Paper p="xl" withBorder shadow="md" radius="md" w={320}>
        <Stack>
          <Title order={2} ta="center">
            KMVChat
          </Title>
          <TextInput
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.currentTarget.value)}
          />
          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
          />
          <Button onClick={submit}>
            {mode === "login" ? "Log in" : "Register"}
          </Button>
          <Button
            variant="subtle"
            size="xs"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login"
              ? "Need an account? Sign up"
              : "Already have an account? Log in"}
          </Button>
          <Button
            variant="default"
            size="xs"
            onClick={() => {
              setMode("login");
              setUsername("user");
              setPassword("password");
              setErr("");
            }}
          >
            Explore with the demo account
          </Button>
          {err && (
            <Text c="red" size="sm">
              {err}
            </Text>
          )}
        </Stack>
      </Paper>
    </Center>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const id = localStorage.getItem("user_id");
    const uname = localStorage.getItem("username");
    if (id && uname) return { user_id: Number(id), username: uname };
    return null;
  });
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [newRoom, setNewRoom] = useState("");
  const [presence, setPresence] = useState<number[]>([]);
  const [typingUsers, setTypingUsers] = useState<any>({});
  const wsRef = useRef<WebSocket | null>(null);

  const loadRooms = async () => {
    const res = await fetch(API + "/rooms");
    const data = await res.json();
    setRooms(data);
    if (!activeRoom && data.length > 0) {
      setActiveRoom(data[0]);
    }
  };

  useEffect(() => {
    if (user) loadRooms();
  }, [user]);

  useEffect(() => {
    if (!user || !activeRoom) return;

    fetch(API + "/rooms/" + activeRoom.id + "/messages")
      .then((r) => r.json())
      .then((data) => setMessages(data));

    let cancelled = false;
    let retryTimer: any = null;

    const connect = () => {
      const ws = new WebSocket(
        WS + "/ws?user_id=" + user.user_id + "&room_id=" + activeRoom.id
      );
      wsRef.current = ws;

      ws.onmessage = (ev) => {
        const data: any = JSON.parse(ev.data);
        if (data.type === "message") {
          setMessages((prev) => [...prev, data]);
        } else if (data.type === "presence") {
          setPresence(data.users);
        } else if (data.type === "typing") {
          setTypingUsers((prev: any) => ({
            ...prev,
            [data.user_id]: { username: data.username, at: Date.now() },
          }));
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        retryTimer = setTimeout(connect, 1000);
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      wsRef.current?.close();
    };
  }, [user, activeRoom]);

  useEffect(() => {
    const t = setInterval(() => {
      setTypingUsers((prev: any) => {
        const next: any = {};
        const now = Date.now();
        for (const k in prev) {
          if (now - prev[k].at < 3000) next[k] = prev[k];
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const send = () => {
    if (!draft.trim() || !wsRef.current) return;
    wsRef.current.send(JSON.stringify({ type: "message", body: draft }));
    setDraft("");
  };

  const onType = (v: string) => {
    setDraft(v);
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: "typing" }));
    }
  };

  const createRoom = async () => {
    if (!newRoom.trim()) return;
    const res = await fetch(API + "/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newRoom }),
    });
    const data = await res.json();
    setNewRoom("");
    loadRooms();
    if (data.id) setActiveRoom(data);
  };

  const logout = () => {
    localStorage.removeItem("user_id");
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={(u: User) => setUser(u)} />;
  }

  const typingNames = Object.keys(typingUsers)
    .filter((k) => Number(k) !== user.user_id)
    .map((k) => (typingUsers as any)[k].username);

  return (
    <AppShell
      navbar={{ width: 220, breakpoint: 0 }}
      header={{ height: 56 }}
      padding={0}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Title order={4}>
            KMVChat {activeRoom && <Text span c="dimmed">/ #{activeRoom.name}</Text>}
          </Title>
          <Group gap="xs">
            <Avatar radius="xl" size="sm" color="grape">
              {user.username.slice(0, 1).toUpperCase()}
            </Avatar>
            <Text size="sm">{user.username}</Text>
            <ActionIcon variant="subtle" onClick={logout} aria-label="logout">
              <IconLogout size={16} />
            </ActionIcon>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <Stack gap="xs" h="100%">
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
            Rooms
          </Text>
          <ScrollArea style={{ flex: 1 }}>
            <Stack gap={2}>
              {rooms.map((r) => (
                <NavLink
                  key={r.id}
                  label={"#" + r.name}
                  active={activeRoom?.id === r.id}
                  onClick={() => setActiveRoom(r)}
                />
              ))}
            </Stack>
          </ScrollArea>
          <Group gap={4} wrap="nowrap">
            <TextInput
              placeholder="new room"
              value={newRoom}
              onChange={(e) => setNewRoom(e.currentTarget.value)}
              onKeyDown={(e) => e.key === "Enter" && createRoom()}
              style={{ flex: 1 }}
              size="xs"
            />
            <ActionIcon onClick={createRoom} variant="filled" aria-label="add room">
              <IconPlus size={16} />
            </ActionIcon>
          </Group>
          <Divider my="xs" />
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
            Online ({presence.length})
          </Text>
          <Stack gap={4}>
            {presence.map((u) => (
              <Badge key={u} variant="light" color="green" size="sm">
                user {u}
              </Badge>
            ))}
          </Stack>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
        <ScrollArea style={{ flex: 1 }} p="md">
          <Stack gap="xs">
            {messages.map((m) => (
              <Group key={m.id} align="flex-start" gap="sm">
                <Avatar size="sm" radius="xl" color="blue">
                  {m.username.slice(0, 1).toUpperCase()}
                </Avatar>
                <Box>
                  <Group gap={6}>
                    <Text size="sm" fw={600}>
                      {m.username}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {new Date(m.created_at).toLocaleTimeString()}
                    </Text>
                  </Group>
                  <Text size="sm" dangerouslySetInnerHTML={{ __html: m.body }} />
                </Box>
              </Group>
            ))}
          </Stack>
        </ScrollArea>
        {typingNames.length > 0 && (
          <Text size="xs" c="dimmed" fs="italic" px="md" pb={4}>
            {typingNames.join(", ")} typing...
          </Text>
        )}
        <Box p="sm" style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}>
          <Group gap="xs" wrap="nowrap">
            <TextInput
              value={draft}
              onChange={(e) => onType(e.currentTarget.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={
                activeRoom ? "Message #" + activeRoom.name : "select a room"
              }
              style={{ flex: 1 }}
            />
            <Button onClick={send} rightSection={<IconSend size={16} />}>
              Send
            </Button>
          </Group>
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}
