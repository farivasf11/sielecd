import { Center, Stack, Text } from "@mantine/core";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError();
  console.error(error);

  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : null;

  return (
    <Center mih="100vh" p="md">
      <Stack align="center" maw={480}>
        <h1>Oops!</h1>
        <p>Algo salió mal al cargar esta vista.</p>
        {detail && (
          <Text size="sm" c="dimmed" ta="center">
            {detail}
          </Text>
        )}
      </Stack>
    </Center>
  );
}
