import React, { useState, useEffect } from 'react'
import {
    SafeAreaView,
    Text,
    Button,
    AppState,
    View,
    FlatList,
} from 'react-native'
import RNAndroidNotificationListener from 'react-native-android-notification-listener'

import AsyncStorage from '@react-native-async-storage/async-storage'

import styles from './styles'

let interval: any = null

interface IQrisTransactionProps {
    time: string
    amount: number,
    status: number
}

const Notification: React.FC<IQrisTransactionProps> = ({
    time,
    amount,
    status
}) => {
    return (
        <View style={styles.notificationWrapper}>
            <View style={styles.notification}>
                <View style={styles.notificationInfoWrapper}>
                    <Text style={styles.textInfo}>{`amount: ${amount}`}</Text>
                    <Text style={styles.textInfo}>{`status: ${status}`}</Text>
                    {!!time && (
                        <Text style={styles.textInfo}>{`time: ${time}`}</Text>
                    )}
                </View>
            </View>
        </View>
    )
}

function App() {
    const [hasPermission, setHasPermission] = useState(false)
    const [qrisTransactions, setQrisTransactions] = useState<any>(null)

    const handleOnPressPermissionButton = async () => {
        RNAndroidNotificationListener.requestPermission()
    }

    const handleAppStateChange = async (
        nextAppState: string,
        force = false
    ) => {
        if (nextAppState === 'active' || force) {
            const status =
                await RNAndroidNotificationListener.getPermissionStatus()
            setHasPermission(status !== 'denied')
        }
    }

    const handleCheckNotificationInterval = async () => {
        const lastStoredQrisTransaction = await AsyncStorage.getItem(
            '@qrisTransactions'
        )

        if (lastStoredQrisTransaction) {
            setQrisTransactions(JSON.parse(lastStoredQrisTransaction))
        }
    }

    useEffect(() => {
        clearInterval(interval)
        interval = setInterval(handleCheckNotificationInterval, 3000)

        const listener = AppState.addEventListener(
            'change',
            handleAppStateChange
        )

        handleAppStateChange('', true)

        return () => {
            clearInterval(interval)
            listener.remove()
        }
    }, [])

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.buttonWrapper}>
                <Text
                    style={[
                        styles.permissionStatus,
                        { color: hasPermission ? 'green' : 'red' },
                    ]}>
                    {hasPermission
                        ? 'Allowed to handle notifications'
                        : 'NOT allowed to handle notifications'}
                </Text>
                <Button
                    title='Open Configuration'
                    onPress={handleOnPressPermissionButton}
                    disabled={hasPermission}
                />
            </View>
            <View style={styles.notificationsWrapper}>
                {qrisTransactions && (
                    <FlatList
                        data={qrisTransactions}
                        keyExtractor={(_, index) => index.toString()}
                        renderItem={({ item }) => (
                            <Notification
                                app={qrisTransactions.app}
                                {...item}
                            />
                        )}
                    />
                )}
            </View>
        </SafeAreaView>
    )
}

export default App
