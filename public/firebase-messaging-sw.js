importScripts('https://www.gstatic.com/firebasejs/8.2.0/firebase-app.js')
importScripts('https://www.gstatic.com/firebasejs/8.2.0/firebase-messaging.js')

const firebaseConfig = {
	apiKey: 'AIzaSyAPrlQ1P4B7AfENkmGQ7HASKuzhRkpLqrc',
	authDomain: 'temp-freelancer.firebaseapp.com',
	projectId: 'temp-freelancer',
	storageBucket: 'temp-freelancer.appspot.com',
	messagingSenderId: '651898225217',
	appId: '1:651898225217:web:99e55d642054ef89587cc0',
}

firebase.initializeApp(firebaseConfig)

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
	console.log('[firebase-messaging-sw.js] Received background message:', payload)

	self.registration.showNotification(payload.data.title, {
		body: payload.data.body,
		// icon: payload.data.icon,
		// badge: '/images/test.png'
	})

	self.addEventListener('notificationclick', async (e) => {
		e.notification.close()
		await clients.openWindow('http://localhost:5000')
	})
})
