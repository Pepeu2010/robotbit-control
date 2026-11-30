# IMPORTANTE: micro:bit não aparece na busca Bluetooth

A **micro:bit é o periférico BLE**: ela **anuncia** seu sinal; o navegador Safari com beacio ou Chrome é quem procura. O firmware precisa ser gravado **na micro:bit**, não no celular.

## Passo 1 — garantir que ela anuncia Bluetooth

1. Abra **https://makecode.microbit.org/** e crie um projeto para o modelo de sua placa.
2. Em **Extensões**, instale **Bluetooth**. Se solicitar remover `radio`, aceite.
3. Abra **Configurações do projeto → Bluetooth → No Pairing Required** e **salve**. Esse modo deixa a placa descoberta/conectável sem PIN, mas qualquer dispositivo próximo poderá tentar conectar: use somente em ambiente controlado.
4. Importe `firmware/teste-bluetooth-makecode.py` na guia **Python do MakeCode**, ou `firmware/teste-bluetooth-makecode.ts` no **JavaScript do MakeCode**. Este teste não mexe nos servos.
5. Grave o programa na micro:bit. **Não basta editar o código no site ou salvar o projeto: tem que transferir o novo .hex para a placa.**
6. Ligue a micro:bit com alimentação estável. Um **quadradinho** na matriz LED indica que o teste foi inicializado; um **✓** significa que algum dispositivo se conectou; um **X** indica desconexão. Se a tela ficar apagada ou apresentar um código de erro, resolva isso antes do Bluetooth.
7. No Safari com beacio ativado (ou Chrome Android), abra **https://robotbit-control.vercel.app/bluetooth-test.html**. Toque em **Buscar dispositivos BLE** e procure **BBC micro:bit**. Não é necessário entrar nas configurações do Bluetooth do iPhone e tentar fazer pareamento do sistema.
8. Se a placa aparecer e o teste indicar **serviço UART encontrado**, a rádio BLE está funcionando. Volte ao MakeCode, **mantenha Bluetooth e No Pairing Required** e grave o receptor completo `receptor-makecode-v6.py`. Só depois volte ao controle da garra.

## Garra fecha, mas não tem força de aperto?

**Não existe botão de “torque máximo” no Web Bluetooth.** Os comandos apenas definem a posição desejada do servo; a força real depende do motor, da alimentação e da mecânica.

1. **Não chega a encostar no objeto:** a faixa P8 pode estar curta. Ajuste `GARRA_FECHADA` aos poucos no firmware v6, observando o curso real. Pare antes de pressionar o batente.
2. **Fecha corretamente, mas deixa o objeto escapar:** verifique a fixação da garra e das engrenagens, superfície de contato das pontas, atrito e comprimento da alavanca. Uma alavanca menor pode gerar maior força na ponta, com menor alcance.
3. **Perde força ou treme quando começa a segurar:** confirme o modelo exato do servo e a alimentação correta da Robotbit. Um SG90 típico opera por volta de 4,8–6 V; não use tensões acima das especificações do seu servo **nem** da versão da sua placa Robotbit. Use alimentação dimensionada para a corrente dos servos, sem alimentar os motores pelo pino de sinal da micro:bit.
4. **Fica zumbindo, esquentando, estalando ou reinicia a micro:bit:** interrompa os movimentos, remova a carga e examine travamento, ligação dos fios e fonte. Não tente compensar aumentando o ângulo para além da posição física alcançável.
5. **Precisa segurar objetos mais pesados:** talvez seja necessário um servo com mais torque e/ou outro mecanismo. Verifique antes se a placa pode fornecer a corrente exigida ou utilize driver/fonte adequados, com terra comum e tensão correta.

Os **botões Abrir e Fechar do site** percorrem os extremos programados; o joystick direito permite ajustes graduais. No receptor antigo, a faixa inicial é de apenas 80° a 100°. No v6, os limites são configurados no início de `receptor-makecode-v6.py`. **Não é seguro colocar 0° ou 180° como tentativa de ganhar força.**

---

## Se o teste falhar

- **Nada aparece na lista**: verifique se a extensão Bluetooth e a configuração No Pairing Required foram salvas antes de baixar/gravar o programa; reinicie a micro:bit; aproxime o celular; deixe outros aplicativos desconectados; confira a permissão do beacio para o site no Safari.
- **Aparece na lista mas o GATT falha**: reinicie Bluetooth do telefone e micro:bit e remova conexões BLE concorrentes.
- **GATT conecta mas o serviço UART está ausente**: o programa gravado na micro:bit não está expondo o serviço esperado, ou as permissões não permitem o acesso. Regrave o teste MakeCode acima.
- **Conecta ao serviço UART mas motores não movem**: gravação do teste BLE não contém controle de servos, por segurança. Regrave o receptor completo após confirmar que a busca funciona.
- **Safari diz Web Bluetooth indisponível**: habilite o beacio no Safari, conceda permissão ao domínio e recarregue a página; teste fora de navegadores internos ou abas privadas.

### Limite da garantia

A busca do site agora usa **todos os dispositivos BLE próximos** como seleção principal, e opcionalmente permite filtrar pelo nome micro:bit. Isso resolve filtros muito restritivos no navegador, mas **não pode iniciar anúncios se a placa estiver executando um firmware sem Bluetooth**, nem substituir a instalação física do programa. A conexão real só pode ser validada com a placa.

---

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
