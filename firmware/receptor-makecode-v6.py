# Robotbit Control - Receptor MakeCode Python v6
# Cole no editor PYTHON do https://makecode.microbit.org/ (nao MicroPython puro).
# Adicione a extensao Bluetooth. Mantem os mesmos comandos da v5.
# PINOS: P8 = garra, P12 = base, P13 = braco, P14 = pulso.
#
# IMPORTANTE: nao use 0..180 automaticamente. O limite mecanico da SUA
# garra depende da montagem. Calibre com pequenas alteracoes e sem carga.
# Por seguranca, a faixa inicial abaixo ainda e 80..100 graus.
#
# ALTERE APENAS APOS TESTE FISICO:
GARRA_ABERTA = 100
GARRA_FECHADA = 80
# Permite montagens com sentido de giro invertido.
GARRA_MIN = GARRA_FECHADA
GARRA_MAX = GARRA_ABERTA
SENTIDO_ABRIR = 1
if GARRA_ABERTA < GARRA_FECHADA:
    GARRA_MIN = GARRA_ABERTA
    GARRA_MAX = GARRA_FECHADA
    SENTIDO_ABRIR = -1
BASE_MIN = 80
BASE_MAX = 100
BRACO_MIN = 80
BRACO_MAX = 100
PULSO_MIN = 80
PULSO_MAX = 100

pos8 = 90
pos12 = 90
pos13 = 90
pos14 = 90
alvo8 = 90
passo = 1
travado = True
movimento_total = False

def limitar(valor, minimo, maximo):
    if valor < minimo:
        return minimo
    if valor > maximo:
        return maximo
    return valor

def conectado():
    basic.show_icon(IconNames.SMALL_SQUARE)

def desconectado():
    global travado, alvo8, movimento_total
    travado = True
    alvo8 = pos8
    movimento_total = False
    basic.show_icon(IconNames.NO)

def receber():
    global pos12, pos13, pos14, alvo8, passo, travado, movimento_total
    comando = bluetooth.uart_read_until(serial.delimiters(Delimiters.NEW_LINE))
    if comando == "!":
        travado = True
        alvo8 = pos8
        movimento_total = False
        basic.show_icon(IconNames.NO)
        return

    # Handshake SEM mover os motores. O site usa RB6 para detectar este firmware.
    if comando == "?":
        bluetooth.uart_write_line("RB6")
        return

    if comando == "#":
        travado = False
        movimento_total = False
        basic.show_icon(IconNames.YES)
        return
    if travado:
        return

    if comando == "1":
        passo = 1
    elif comando == "2":
        passo = 2
    elif comando == "3":
        passo = 3
    elif comando == "L":
        pos12 = limitar(pos12 - passo, BASE_MIN, BASE_MAX)
        pins.servo_write_pin(AnalogPin.P12, pos12)
    elif comando == "R":
        pos12 = limitar(pos12 + passo, BASE_MIN, BASE_MAX)
        pins.servo_write_pin(AnalogPin.P12, pos12)
    elif comando == "B":
        pos13 = limitar(pos13 - passo, BRACO_MIN, BRACO_MAX)
        pins.servo_write_pin(AnalogPin.P13, pos13)
    elif comando == "F":
        pos13 = limitar(pos13 + passo, BRACO_MIN, BRACO_MAX)
        pins.servo_write_pin(AnalogPin.P13, pos13)
    elif comando == "D":
        pos14 = limitar(pos14 - passo, PULSO_MIN, PULSO_MAX)
        pins.servo_write_pin(AnalogPin.P14, pos14)
    elif comando == "U":
        pos14 = limitar(pos14 + passo, PULSO_MIN, PULSO_MAX)
        pins.servo_write_pin(AnalogPin.P14, pos14)
    elif comando == "O":
        # Preserva o protocolo antigo: O aumenta o angulo da garra.
        alvo8 = limitar(alvo8 + passo * SENTIDO_ABRIR, GARRA_MIN, GARRA_MAX)
        movimento_total = False
    elif comando == "C":
        alvo8 = limitar(alvo8 - passo * SENTIDO_ABRIR, GARRA_MIN, GARRA_MAX)
        movimento_total = False
    elif comando == "A":
        # Abrir ate o limite SEGURO calibrado da garra.
        alvo8 = GARRA_ABERTA
        movimento_total = True
    elif comando == "Z":
        # Fechar ate o limite SEGURO calibrado da garra.
        alvo8 = GARRA_FECHADA
        movimento_total = True

def atualizar_garra():
    global pos8, movimento_total
    # Sempre solta o servo apos 1 passo, sem prender o evento de UART.
    if not travado:
        if pos8 < alvo8:
            pos8 = pos8 + 1
            pins.servo_write_pin(AnalogPin.P8, pos8)
        elif pos8 > alvo8:
            pos8 = pos8 - 1
            pins.servo_write_pin(AnalogPin.P8, pos8)
        elif movimento_total:
            movimento_total = False
            bluetooth.uart_write_line("GRIP_OK")
    basic.pause(45)

bluetooth.on_bluetooth_connected(conectado)
bluetooth.on_bluetooth_disconnected(desconectado)
bluetooth.on_uart_data_received(serial.delimiters(Delimiters.NEW_LINE), receber)
bluetooth.start_uart_service()

# Liga na posicao central. Se for inseguro para a montagem,
# DESENCAIXE os bracos do servo antes de ligar.
pins.servo_write_pin(AnalogPin.P8, pos8)
pins.servo_write_pin(AnalogPin.P12, pos12)
pins.servo_write_pin(AnalogPin.P13, pos13)
pins.servo_write_pin(AnalogPin.P14, pos14)
basic.show_icon(IconNames.SMALL_SQUARE)
basic.forever(atualizar_garra)
