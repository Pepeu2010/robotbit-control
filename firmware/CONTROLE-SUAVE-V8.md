# Receptor MakeCode v8 — mais fluidez sem forçar os servos

Compatível com Robotbit Control v6.1, com os mesmos pinos **P12 (base), P13 (braço), P14 (pulso), P8 (garra)**.

### O que muda em relação à v7
- Atualização dos servos em passos de **1°**, com ciclos planejados mais curtos (4 ms entre canais + 12 ms de descanso, somados ao tempo do próprio MakeCode). A v7 tinha 9 ms entre canais + 22 ms de descanso. Isso aumenta a velocidade dos movimentos gradativos, sem comandos de salto brusco.
- O buffer de posição alvo passa de 3° para 4° nos comandos manuais, evitando que comandos legítimos sejam descartados tão cedo quando o servo está se movendo.
- Comandos UART preservados: `L/R`, `B/F`, `D/U`, `O/C`, `1/2/3`, `A/Z`, `#` e `!`. Identificação de versão por `?` responde `RB8`.
- Os quatro canais mantêm limites **independentes**. Ao parar, não há filas de comandos residuais ilimitadas.

### Força e fechamento da garra
Este firmware mantém **o último ângulo ordenado**, o que permite ao servo exercer seu torque normal de sustentação. Ele **não aumenta artificialmente a corrente, tensão ou torque**. A força real depende de alimentação, servo, atrito, geometria da garra e do contato com o objeto.

Os limites começam propositalmente em **80°–100°** em cada articulação. Para alcançar a abertura e o fechamento físicos, ajuste **GARRA_ABERTA** e **GARRA_FECHADA** gradualmente conforme o mecanismo, evitando a posição em que os dedos batem e o motor fica zumbindo. **Não use 0° e 180° como “força máxima”.**

### Como instalar
1. Confirme a tensão/corrente suportadas pela Robotbit e pelos seus servos. Não alimente os quatro servos pelo pino de sinal da micro:bit.
2. Em https://makecode.microbit.org, selecione o modelo da placa e adicione a extensão Bluetooth. No projeto Bluetooth, configure as permissões de pareamento de acordo com seu uso.
3. Abra `receptor-makecode-v8.py` **na aba Python do MakeCode** (não no MicroPython puro).
4. Confira os quatro pares MIN/MAX e os dois limites da garra. Verifique se a montagem pode ir até 90° sem travar.
5. Com os mecanismos desobstruídos, grave o novo programa na micro:bit. Confirme a presença no teste Bluetooth e conecte no site.
6. Ative o controle no modo **Preciso** e teste **um analógico por vez**, próximo da posição central. Depois combine dois eixos.
7. Se houver vibração, estalos, aquecimento, reinicialização da micro:bit, ou a garra pressionar o batente físico, **interrompa** e confira a alimentação, os fios, a fixação e os limites.

### Limitações
A suavidade visual e a transmissão BLE não comprovam movimento real: não há sensor de ângulo/torque ou corrente conectado ao sistema. O código precisa ser compilado e testado na placa; não é possível prometer latência fixa nem fechamento “100% forte” sem conhecer o hardware.

O botão PARAR do aplicativo envia bloqueio por software; **não equivale a cortar energia física**.
