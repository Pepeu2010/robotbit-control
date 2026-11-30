// Robotbit Control - DIAGNOSTICO BLE SEM SERVOS
// Cole na guia JAVASCRIPT do MakeCode: https://makecode.microbit.org/
// Adicione a extensao Bluetooth e use "No Pairing Required" nos ajustes.
// Regrave a placa depois de alterar essas opcoes.
// Nenhum comando move motores.
bluetooth.onBluetoothConnected(function () {
    basic.showIcon(IconNames.Yes)
})
bluetooth.onBluetoothDisconnected(function () {
    basic.showIcon(IconNames.No)
})
bluetooth.startUartService()
basic.showIcon(IconNames.SmallSquare)
