import { Redis } from "@upstash/redis";
const redis = new Redis({
  url: "https://loyal-racer-11296.upstash.io",
  token: "ASwgAAIncDFlYzRmOWNjYzg0YWU0YmIzYjY3ZWIxMjI2ZGJhZDZjYnAxMTEyOTY",
});

/*
await redis.json.set("sesion:usuario123", "$", {
  userId: "123",
  artists: {
    "artista-1": {
      nombre: "Artista Uno",
      tracks: 150,
      album: 10,
    },
    "artista-2": {
      nombre: "Artista Dos",
      tracks: 85,
      album: 5,
    },
  },
});
*/
