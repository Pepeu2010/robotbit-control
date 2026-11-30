# ROBOTBIT CONTROL — RECEPTOR MAKECODE PYTHON V8 (4 SERVOS)
# Editor: https://makecode.microbit.org/ -> Python (NAO MicroPython puro).
# Instale a extensao Bluetooth. Projeto -> Bluetooth -> No Pairing Required.
# P8=garra; P12=base; P13=braco; P14=pulso.
#
# A v8 recebe os mesmos comandos UART do site v6.1:
# L/R, B/F, D/U, O/C, A/Z, #, !, 1/2/3, ?.
# RB8 responde ao comando ?. GRIP_OK confirma somente o alvo programado.
#
# IMPORTANTE: limites de fabrica conservadores. NAO ponha 0..180 sem
# verificar a montagem real, batentes e o sentido de giro.
GARRA_ABERTA = 100
GARRA_FECHADA = 80
BASE_MIN = 80
BASE_MAX = 100
BRACO_MIN = 80
BRACO_MAX = 100
PULSO_MIN = 80
PULSO_MAX = 100

# Pequeno buffer de posicao comandada (nao acumula comandos sem limite).
# Evita acumular muitas ordens BLE enquanto o servo ainda esta andando.
ADIANTAMENTO_MAX = 4
# Intervalo extra apos atualizar todos os servos. Movimentos graduais.
PAUSA_POR_SERVO_MS = 4
PAUSA_CICLO_MS = 12

GARRA_MIN = GARRA_FECHADA
GARRA_MAX = GARRA_ABERTA
SENTIDO_ABRIR = 1
if GARRA_ABERTA < GARRA_FECHADA:
    GARRA_MIN = GARRA_ABERTA
    GARRA_MAX = GARRA_FECHADA
    SENTIDO_ABRIR = -1

def limitar(n, menor, maior):
    if n < menor:
        return menor
    if n > maior:
        return maior
    return n

def novo_alvo(alvo, atual, delta, minimo, maximo):
    # Aceita passos de 1, 2 ou 3 graus, mas NAO enfileira um curso ilimitado.
    proximo = limitar(alvo + delta, minimo, maximo)
    return limitar(proximo, atual - ADIANTAMENTO_MAX, atual + ADIANTAMENTO_MAX)

pos8 = limitar(90, GARRA_MIN, GARRA_MAX)
pos12 = limitar(90, BASE_MIN, BASE_MAX)
pos13 = limitar(90, BRACO_MIN, BRACO_MAX)
pos14 = limitar(90, PULSO_MIN, PULSO_MAX)
alvo8 = pos8
alvo12 = pos12
alvo13 = pos13
alvo14 = pos14
passo = 1
travado = True
fechamento_automatico = False

def conectado():
    # Conexao nao destrava o robo!
    basic.show_icon(IconNames.SMALL_SQUARE)

def desconectado():
    global travado, alvo8, alvo12, alvo13, alvo14, fechamento_automatico
    travado = True
    alvo8 = pos8
    alvo12 = pos12
    alvo13 = pos13
    alvo14 = pos14
    fechamento_automatico = False
    basic.show_icon(IconNames.NO)

def receber():
    global travado, passo, fechamento_automatico
    global alvo8, alvo12, alvo13, alvo14
    comando = bluetooth.uart_read_until(serial.delimiters(Delimiters.NEW_LINE))
    if comando == "?":
        bluetooth.uart_write_line("RB8")
        return
    if comando == "!":
        travado = True
        alvo8 = pos8
        alvo12 = pos12
        alvo13 = pos13
        alvo14 = pos14
        fechamento_automatico = False
        basic.show_icon(IconNames.NO)
        return
    if comando == "#":
        travado = False
        fechamento_automatico = False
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
        alvo12 = novo_alvo(alvo12, pos12, -passo, BASE_MIN, BASE_MAX)
    elif comando == "R":
        alvo12 = novo_alvo(alvo12, pos12, passo, BASE_MIN, BASE_MAX)
    elif comando == "B":
        alvo13 = novo_alvo(alvo13, pos13, -passo, BRACO_MIN, BRACO_MAX)
    elif comando == "F":
        alvo13 = novo_alvo(alvo13, pos13, passo, BRACO_MIN, BRACO_MAX)
    elif comando == "D":
        alvo14 = novo_alvo(alvo14, pos14, -passo, PULSO_MIN, PULSO_MAX)
    elif comando == "U":
        alvo14 = novo_alvo(alvo14, pos14, passo, PULSO_MIN, PULSO_MAX)
    elif comando == "O":
        alvo8 = novo_alvo(alvo8, pos8, passo * SENTIDO_ABRIR, GARRA_MIN, GARRA_MAX)
        fechamento_automatico = False
    elif comando == "C":
        alvo8 = novo_alvo(alvo8, pos8, -passo * SENTIDO_ABRIR, GARRA_MIN, GARRA_MAX)
        fechamento_automatico = False
    elif comando == "A":
        # Abre apenas ate o limite CALIBRADO, sem alterar torque.
        alvo8 = GARRA_ABERTA
        fechamento_automatico = True
    elif comando == "Z":
        alvo8 = GARRA_FECHADA
        fechamento_automatico = True

def atualizar_servos():
    global pos8, pos12, pos13, pos14, fechamento_automatico
    if not travado:
        # Cada atualizacao avanca no maximo 1 grau em cada servo.
        # Mudamos o valor SOMENTE quando a posicao-alvo varia:
        # o PWM continua segurando a ultima posicao programada.
        # Movimentos graduais sem usar os extremos mecanicos por forca.
        if pos12 < alvo12:
            pos12 = pos12 + 1
            pins.servo_write_pin(AnalogPin.P12, pos12)
        elif pos12 > alvo12:
            pos12 = pos12 - 1
            pins.servo_write_pin(AnalogPin.P12, pos12)
        basic.pause(PAUSA_POR_SERVO_MS)

        if pos13 < alvo13:
            pos13 = pos13 + 1
            pins.servo_write_pin(AnalogPin.P13, pos13)
        elif pos13 > alvo13:
            pos13 = pos13 - 1
            pins.servo_write_pin(AnalogPin.P13, pos13)
        basic.pause(PAUSA_POR_SERVO_MS)

        if pos14 < alvo14:
            pos14 = pos14 + 1
            pins.servo_write_pin(AnalogPin.P14, pos14)
        elif pos14 > alvo14:
            pos14 = pos14 - 1
            pins.servo_write_pin(AnalogPin.P14, pos14)
        basic.pause(PAUSA_POR_SERVO_MS)

        if pos8 < alvo8:
            pos8 = pos8 + 1
            pins.servo_write_pin(AnalogPin.P8, pos8)
        elif pos8 > alvo8:
            pos8 = pos8 - 1
            pins.servo_write_pin(AnalogPin.P8, pos8)
        basic.pause(PAUSA_POR_SERVO_MS)
        if fechamento_automatico and pos8 == alvo8:
            fechamento_automatico = False
            bluetooth.uart_write_line("GRIP_OK")
    basic.pause(PAUSA_CICLO_MS)

bluetooth.on_bluetooth_connected(conectado)
bluetooth.on_bluetooth_disconnected(desconectado)
bluetooth.on_uart_data_received(serial.delimiters(Delimiters.NEW_LINE), receber)
bluetooth.start_uart_service()

# ATENCAO: valores iniciais podem mover um braco mal montado.
# Retire a carga e verifique a posicao de 90 graus antes da gravacao.
pins.servo_write_pin(AnalogPin.P12, pos12)
basic.pause(120)
pins.servo_write_pin(AnalogPin.P13, pos13)
basic.pause(120)
pins.servo_write_pin(AnalogPin.P14, pos14)
basic.pause(120)
pins.servo_write_pin(AnalogPin.P8, pos8)
basic.show_icon(IconNames.SMALL_SQUARE)
basic.forever(atualizar_servos)
