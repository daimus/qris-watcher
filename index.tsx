import { AppRegistry } from 'react-native'
import { RNAndroidNotificationListenerHeadlessJsName } from 'react-native-android-notification-listener'

import AsyncStorage from '@react-native-async-storage/async-storage'
import { name as appName } from './app.json'
import App from './src/App'
import Config from 'react-native-config';
import { extractAmount } from './src/lib/util'
import axios from 'axios'

const headlessNotificationListener = async ({ notification }: any) => {
    /**
     * This notification is a JSON string in the follow format:
     *  {
     *      "app": string,
     *      "title": string,
     *      "titleBig": string,
     *      "text": string,
     *      "subText": string,
     *      "summaryText": string,
     *      "bigText": string,
     *      "audioContentsURI": string,
     *      "imageBackgroundURI": string,
     *      "extraInfoText": string,
     *      "groupedMessages": Array<Object> [
     *          {
     *              "title": string,
     *              "text": string
     *          }
     *      ]
     *  }
     */

    if (notification) {
        const notificationJson = JSON.parse(notification);
        // Validate notification source
        if (notificationJson.app === Config.QRIS_APP_ID && notificationJson.title === Config.QRIS_APP_TITLE) {
            // Extract amount
            let amount = 0;
            if (notificationJson.groupedMessages && notificationJson.groupedMessages.length > 0){
                amount = extractAmount(notificationJson.groupedMessages[notificationJson.groupedMessages.length - 1].text);
            } else {
                amount = extractAmount(notificationJson.text);
            }
            const webhookUrl = Config.WEBHOOK_URL || "";
            if (webhookUrl && amount){
                // Send QRIS transaction
                const response = await axios.post(webhookUrl, {
                    amount: amount,
                    time: notificationJson.time
                }, {
                    // Ignore axios error
                    validateStatus: function(s){
                        return true
                    }
                });
                const result = {
                    amount: amount,
                    time: notificationJson.time,
                    status: response.status
                }
                // Save transactions
                let qrisTransactions : Array<any> = [];
                const prevTransactions = await AsyncStorage.getItem('@qrisTransactions');
                if (!!prevTransactions){
                    qrisTransactions = [...JSON.parse(prevTransactions)]
                }
                qrisTransactions.push(result)
                await AsyncStorage.setItem('@qrisTransactions', JSON.stringify(qrisTransactions))
            }
        }

    }
}

/**
 * AppRegistry should be required early in the require sequence
 * to make sure the JS execution environment is setup before other
 * modules are required.
 */
AppRegistry.registerHeadlessTask(
    RNAndroidNotificationListenerHeadlessJsName,
    () => headlessNotificationListener
)

AppRegistry.registerComponent(appName, () => App)
