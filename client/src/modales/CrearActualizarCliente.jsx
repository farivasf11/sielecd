import { Button, InputBase, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { Cliente } from "../servicios/clientes";
import { getApiErrorMessage } from "../servicios/config";
import { modals } from "@mantine/modals";
import { IMaskInput } from "react-imask";

export default function CrearActualizarCliente({
  clienteCreado,
  crearCliente,
  clienteSeleccionado,
  nombreCliente = "",
}) {
  const form = useForm({
    mode: "uncontrolled",
    initialValues: {
      nombre: crearCliente ? nombreCliente : clienteSeleccionado.nombre,
      correo: crearCliente ? "" : clienteSeleccionado.correo,
      telefono: crearCliente ? "" : clienteSeleccionado.telefono,
      domicilio: crearCliente ? "" : clienteSeleccionado.domicilio,
    },
    validate: {
      correo: (value) => (/^\S+@\S+$/.test(value) ? null : "Correo invalido"),
      nombre: (value) => (value === "" ? "Ingresa el nombre" : null),
      domicilio: (value) => (value === "" ? "Ingresa un domicilio" : null),
    },
  });
  const handleApiError = (error, fallbackTitle) => {
    console.error(error);
    const status = error?.response?.status;
    const message = getApiErrorMessage(
      error,
      status === 409
        ? "Este correo ya está registrado."
        : "No se pudo guardar el cliente."
    );
    if (status === 409) {
      form.setFieldError("correo", message);
    }
    notifications.show({
      title: fallbackTitle,
      message,
      color: "red",
    });
  };

  return (
    <form
      onSubmit={form.onSubmit(async (valores) => {
        if (crearCliente) {
          try {
            const result = await Cliente.crearCliente(valores);
            modals.closeAll();
            clienteCreado(result.data);
          } catch (error) {
            handleApiError(error, "No se pudo crear el cliente");
          }
        } else {
          try {
            await Cliente.actualizarCliente(clienteSeleccionado.id, valores);
            modals.closeAll();
            clienteCreado();
          } catch (error) {
            handleApiError(error, "No se pudo actualizar el cliente");
          }
        }
      })}
    >
      <Stack>
        <TextInput
          label="Nombre"
          placeholder="Ingrese el Nombre"
          key={form.key("nombre")}
          {...form.getInputProps("nombre")}
        />
        <TextInput
          label="Correo"
          placeholder="Ingrese el correo"
          key={form.key("correo")}
          {...form.getInputProps("correo")}
        />
        <InputBase
          label="Telefono"
          component={IMaskInput}
          mask="(000) 000 0000"
          placeholder="Ingrese número de teléfono"
          key={form.key("telefono")}
          {...form.getInputProps("telefono")}
        />
        <TextInput
          label="Domicilio"
          placeholder="Ingrese el Domicilio"
          key={form.key("domicilio")}
          {...form.getInputProps("domicilio")}
        />
        <Button type="submit">
          {crearCliente ? "Crear Cliente" : "Actualizar Cliente"}
        </Button>
      </Stack>
    </form>
  );
}
