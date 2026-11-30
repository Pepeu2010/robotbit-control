# Receptor Robotbit v7 — Controle suave de quatro servos

Este programa opcional do **Microsoft MakeCode Python** é compatível com o site Robotbit Control v5.6 e preserva os quatro pinos: **P12 (base), P13 (braço), P14 (pulso), P8 (garra)**.

## O que muda
- Todos os quatro motores têm **posição-alvo independente**. O receptor avança **no máximo 1 grau por atualização**, evitando saltos bruscos.
- Limite de **3 graus de comandos pendentes** em cada motor nos comandos manuais. Isso reduz movimento residual após soltar os joysticks.
- Só envia uma nova posição ao servo se ela mudou. Não fica reescrevendo o mesmo comando em cada ciclo.
- Intercala pequenas pausas nas atualizações dos motores, para evitar ordenar as quatro mudanças de uma vez.
- Preserva o protocolo BLE UART anterior e os comandos `#` (habilitar), `!` (bloquear), `L/R`, `B/F`, `D/U`, `O/C`, `1/2/3`, `A/Z`.
- Ao receber `?` responde `RB7`, permitindo ao site identificar o novo receptor.

## Instalação segura
1. Confirme a alimentação adequada dos **quatro servos**. A micro:bit não deve alimentar diretamente a corrente dos motores. Use a alimentação de motores apropriada da Robotbit, dentro das especificações da placa e dos servos.
2. Abra https://makecode.microbit.org/ e selecione a micro:bit correta.
3. Adicione a extensão **Bluetooth**; nas configurações Bluetooth do MakeCode, escolha **No Pairing Required** somente se estiver em ambiente controlado.
4. Abra o arquivo `receptor-makecode-v7.py` **na aba Python do MakeCode**. Não use o editor MicroPython puro.
5. Confira os **quatro grupos de limites** no cabeçalho do arquivo. Os valores iniciais **80°–100°** são propositalmente conservadores: adapte individualmente após testar cada articulação e verificar os batentes mecânicos.
6. Com a garra sem carga e os mecanismos fora de risco, grave o arquivo na micro:bit.
7. No site, conecte pelo Bluetooth, habilite o controle e selecione velocidade **Preciso (1°)**. Movimente **um eixo por vez** inicialmente.

## Se a garra estiver tremendo
- Se **treme mesmo parada e sem nenhum comando**: suspeite de alimentação insuficiente, servo danificado, ligação incorreta, mau contato, montagem comprimida ou engrenagens travadas. Filtro de joystick não resolve tremor físico nessas condições.
- Se **treme ao tocar no joystick**: teste a v5.6 e a v7 em velocidade **Preciso**, com resposta individual P8 reduzida (por exemplo, 65%). Observe se o problema some.
- Se **fecha e fica zumbindo/esquentando**: o limite `GARRA_FECHADA` pode passar do batente físico. **Pare** e recalcule o limite. Não tente aumentar torque via software.
- Se a placa **reinicia quando vários motores se movem**: confira tensão e corrente da fonte sob carga. Isso é típico de queda de alimentação, não de Bluetooth.
- Nunca toque nas engrenagens em movimento. O botão `!` bloqueia comandos **por software**, mas não corta a energia dos motores.

## Limitações
Sem sensores adicionais, o sistema sabe as posições comandadas pelo firmware, não a posição mecânica real do servo. Uma transmissão BLE concluída não comprova que o braço se moveu. O código precisa ser compilado e testado fisicamente; não é possível confirmar a ausência de tremor sem a sua placa.

**Abertura completa** exige calibrar `GARRA_ABERTA` e `GARRA_FECHADA` conforme a mecânica real. Não coloque automaticamente 0° ou 180°.
