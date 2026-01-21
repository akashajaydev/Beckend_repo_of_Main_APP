# Install Redis

```sh
npm i redis
```

# Setup in node.js

```ts
import {createClient} from 'redis'

const redis = redisClient({
	password: process.env.REDIS_PASSWORD,
	socket: {
		host: process.env.REDIS_HOST,
		port: +process.env.REDIS_PORT!,
	},
})
await redis.connect()
```