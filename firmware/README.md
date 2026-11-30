# Firmware opcional v6 — Garra com abertura/fechamento calibráveis

Este receptor mantém os pinos **P8 (garra), P12 (base), P13 (braço), P14 (pulso)** e o serviço **Bluetooth UART** usado pelo site. É código do **Microsoft MakeCode Python**, não MicroPython puro.

## Por que a garra não abre ou fecha 100%?

O receptor original foi configurado com limite de **80° a 100°** para proteger a mecânica. Não é possível saber automaticamente qual é o curso físico completo da sua garra. A abertura total significa alcançar **os dois limites calibrados para sua montagem**, e não forçar um SG90 para 0° ou 180°.

## Instalação e calibração

1. Abra https://makecode.microbit.org/ e escolha o tipo correto de placa.
2. Em Extensões, adicione **Bluetooth**, e use o editor **Python do MakeCode**.
3. Abra `receptor-makecode-v6.py`, cole o código e confira que os valores começam com `GARRA_ABERTA=100` e `GARRA_FECHADA=80`.
4. Desencaixe o braço de acionamento do servo ou retire a carga se a posição inicial de 90° puder forçar o mecanismo.
5. Grave o firmware e teste cuidadosamente com a garra desobstruída.
6. Ajuste **um limite da garra por vez**, poucos graus por teste, até encontrar os pontos em que ela fica completamente aberta e fechada **sem travar, estalar ou pressionar os batentes**.
7. Regrave cada alteração e repita até os limites seguros ficarem definidos.
8. Não altere os limites dos outros três eixos sem testar o mecanismo deles.

**Nunca configure 0° e 180° por tentativa.** Cada montagem pode ter batentes diferentes. Use fonte adequada para os servos; alimentar vários SG90 apenas pela micro:bit pode causar quedas de tensão.

## Protocolo

- Preservados: `L/R` (P12), `B/F` (P13), `D/U` (P14), `O/C` (P8).
- `1/2/3`: passo de 1°, 2° ou 3°.
- `#`: habilitar; `!`: bloquear. Desconectar bloqueia automaticamente.
- `?`: responde `RB6` pela UART TX (identificação do firmware).
- `A`: abrir até `GARRA_ABERTA`, em incrementos de 1°.
- `Z`: fechar até `GARRA_FECHADA`, em incrementos de 1°.
- Quando terminar uma ação de abertura/fechamento total, responde `GRIP_OK`.

O site usa movimentos passo-a-passo com o firmware antigo. Se receber `RB6`, usa os comandos nativos `A/Z` e continua bloqueando os motores até a habilitação manual. O botão de parada `!` é **por software**, não corta a alimentação.

## Atenção

Não foi possível testar este programa com a placa física nesta sessão. Se seu firmware atual foi escrito de outra forma ou se sua garra usa inversão de sentido, revise os limites e o mapeamento antes de gravar.
