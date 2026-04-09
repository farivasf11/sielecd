import {
  AppShell,
  Title,
  Flex,
  NavLink,
  Group,
  Burger,
  LoadingOverlay,
  Box,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useEffect, useMemo } from "react";
import { HealthCheck } from "./servicios/healthcheck";
import {
  IconArticle,
  IconFileReport,
  IconReceipt,
  IconUsers,
} from "@tabler/icons-react";

import { Image } from "@mantine/core";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

const menu = [
  { icon: IconReceipt, label: "Cotizaciones", path: "cotizaciones" },
  { icon: IconArticle, label: "Productos", path: "productos" },
  { icon: IconUsers, label: "Clientes", path: "clientes" },
  { icon: IconFileReport, label: "Historial", path: "historial" },
];

export default function Root() {
  const [opened, { toggle }] = useDisclosure();
  const location = useLocation();
  const navigate = useNavigate();

  const activeIndex = useMemo(() => {
    const i = menu.findIndex((item) =>
      location.pathname.startsWith(`/${item.path}`)
    );
    return i === -1 ? 0 : i;
  }, [location.pathname]);

  const [visible, { close: hideLoader }] = useDisclosure(true);
  useEffect(() => {
    let cancelled = false;
    HealthCheck.validate().finally(() => {
      if (!cancelled) hideLoader();
    });
    return () => {
      cancelled = true;
    };
    // Intentionally mount-only: avoid re-running when disclosure handlers change identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <Box pos="relative">
        <LoadingOverlay
          visible={visible}
          zIndex={1000}
          overlayProps={{ radius: "sm", blur: 2 }}
        />
        <AppShell
          header={{ height: 70 }}
          navbar={{
            width: 280,
            breakpoint: "sm",
            collapsed: { mobile: !opened },
          }}
          padding="md"
        >
          <AppShell.Header>
            <Group h="100%" px="md">
              <Burger
                opened={opened}
                onClick={toggle}
                hiddenFrom="sm"
                size="sm"
              />
              <Flex>
                <Title margin={20}>
                  <Image
                    radius="md"
                    h={69}
                    w={260}
                    fit="contain"
                    src="https://i.postimg.cc/bw9MH6jM/sielecd.jpg"
                  />
                </Title>
              </Flex>
            </Group>
          </AppShell.Header>
          <AppShell.Navbar p="md">
            {menu.map((item, index) => (
              <NavLink
                key={item.label}
                active={index === activeIndex}
                label={item.label}
                leftSection={<item.icon />}
                onClick={() => {
                  navigate(`/${item.path}`);
                }}
              />
            ))}
          </AppShell.Navbar>
          <AppShell.Main>
            <Outlet />
          </AppShell.Main>
        </AppShell>
      </Box>
    </>
  );
}
