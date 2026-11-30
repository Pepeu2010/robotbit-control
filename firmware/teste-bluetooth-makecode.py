# Robotbit Control - DIAGNOSTICO BLE SEM SERVOS
# Cola no PYTHON do MakeCode (makecode.microbit.org), nao no MicroPython puro.
# Instala EXTENSAO Bluetooth ANTES de colar.
#
# IMPORTANTE: Projeto -> Configuracoes -> "No Pairing Required" -> Salvar.
# Depois grave este programa na placa novamente.
#
# O programa nao envia movimentos para os motores!
def ao_conectar():
    basic.show_icon(IconNames.YES)

def ao_desconectar():
    basic.show_icon(IconNames.NO)

bluetooth.on_bluetooth_connected(ao_conectar)
bluetooth.on_bluetooth_disconnected(ao_desconectar)
bluetooth.start_uart_service()
basic.show_icon(IconNames.SMALL_SQUARE)
