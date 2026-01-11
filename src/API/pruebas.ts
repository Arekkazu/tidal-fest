import axios from "axios";
import { sleep } from "bun";
import { prisma } from "../lib/postgres.data.js";
const data = await prisma.artist.findMany();
console.log(data);
const token = Bun.env.acces_token;

const client = axios.create({
  baseURL: "https://openapi.tidal.com/v2",
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.api+json",
  },
  timeout: 10_000,
});

async function getArtistIDfromTrack(trackArtistLink: string) {
  const response = await client.get(`/tracks/${trackArtistLink}`);
  const { data } = response.data;
  return data[0].id;
}

async function getArtisFromID(artistID: string) {
  const response = await client.get(`/artists/${artistID}`);
  const { data } = response.data;
  const { attributes } = data;
  return attributes.name;
}

async function getMe() {
  try {
    const response = await client.get("/users/me");
    const { data } = response.data;
    return data.id;
  } catch (error) {
    console.error("Error al obtener los datos del usuario:", error);
    throw error;
  }
}

async function getTracksFromCollection(id: string) {
  try {
    const response = await client.get(
      `/userCollections/${id}/relationships/tracks?countryCode=CO`,
    );

    return response.data;
  } catch (error) {
    console.error("Error al obtener las canciones de la colección:", error);
    throw error;
  }
}

function getCollection(id: string) {
  return client.get(`/userCollections/203211601?countryCode=CO`);
}

console.log(await getMe());

/*getCollection("203211601")
  .then((response) => {
    // Mostrar todo el JSON recibido sin truncamiento
    console.log(JSON.stringify(response.data, null, 2));
  })
  .catch((err) => {
    console.error(
      "Error al obtener la colección:",
      err?.response?.status,
      err?.response?.data || err.message,
    );
  });
*/

async function getArtis() {
  return await client.get(
    "/userCollections/203211601/relationships/artists?countryCode=CO",
  );
}

/*console.log(
  getArtis()
    .then((response) => response.data)
    .then((data) => console.log(data.data.length)),
    );*/

async function getTracks() {
  const response = await client.get(
    "/userCollections/203211601/relationships/tracks?countryCode=CO&locale=en-US&include=tracks",
  );
  const { data } = response;
  const hola = data.included.map(async (track) => {
    const { relationships } = track;

    const trackLink = relationships.artists.links.self.match(/\/\d+.*$/)[0];
    await new Promise((r) => setTimeout(r, 10000));
    const artisname = await getArtistIDfromTrack(trackLink);

    //return artisname;
  });
}

//await getTracks();
//console.log(await getArtisFromID("12196"));

/*const mapCache = new Map([
  ["3988097", "Falling In Reverse"],
  ["14155", "Avenged Sevenfold"],
  ["6201832", "BTS"],
  ["5623297", "MOMOLAND"],
  ["5527993", "Kenshi Yonezu"],
  ["12196", "Extremoduro"],
  ["13626139", "miki matsubara"],
  ["43341046", "ナイトメア"],
  ["5055374", "ROBE"],
  ["6750723", "BABYMETAL"],
  ["31893532", "LE SSERAFIM"],
  ["3936427", "Red Velvet"],
  ["8036491", "BLACKPINK"],
  ["3577941", "TWICE"],
  ["13866", "Green Day"],
  ["6373", "Pantera"],
  ["9090551", "Ed Maverick"],
  ["65098187", "Styl"],
  ["4108155", "Pierce The Veil"],
  ["4016520", "Esteman"],
  ["30263", "Hikaru Utada"],
  ["19981", "Paramore"],
  ["6309321", "Cafuné"],
  ["4612849", "TV Girl"],
  ["37277", "Slipknot"],
  ["5726607", "Men I Trust"],
  ["19844989", "Twice"],
  ["62075550", "HUNTR/X"],
  ["15574", "My Chemical Romance"],
  ["18695", "The Cure"],
  ["5231646", "Frank Iero"],
  ["14123", "Linkin Park"],
  ["14257857", "Rosa Walton"],
  ["18427418", "Panchiko"],
  ["18467", "Julie Doiron"],
  ["3787455", "Tourniquet"],
  ["16184", "Panic! At The Disco"],
  ["615", "Ozzy Osbourne"],
  ["8173944", "bbno$"],
  ["5725218", "Gerard Way"],
  ["4099308", "Lana Del Rey"],
  ["37203", "Sepultura"],
  ["3850668", "TOOL"],
  ["29037", "The Strokes"],
  ["18734022", "Sambomaster"],
  ["34271032", "Ali"],
  ["4206138", "ASIAN KUNG-FU GENERATION"],
  ["3655604", "Vacations"],
  ["15003", "Skillet"],
  ["19551909", "Vaundy"],
  ["3656871", "Los Bunkers"],
  ["33688290", "seven oops"],
  ["8322777", "GIVEN"],
  ["22205643", "Arianne"],
  ["3781920", "MASS OF THE FERMENTING DREGS"],
  ["6007100", "Mitski"],
  ["3673452", "Belanova"],
  ["5125954", "PXNDX"],
  ["32944", "Guns N' Roses"],
  ["3668002", "Sleeping With Sirens"],
  ["12060", "La Fuga"],
  ["5985223", "indigo la End"],
  ["5635583", "Mon Laferte"],
  ["3915689", "Zoé"],
  ["3824296", "Enjambre"],
  ["8027279", "Bad Bunny"],
  ["4982540", "Diamante Eléctrico"],
  ["64518", "Radiohead"],
  ["8698141", "Polkadot Stingray"],
  ["6418905", "Österreich"],
  ["9512106", "TK from Ling tosite sigure"],
  ["9328215", "Amazarashi"],
  ["9641630", "Cö Shu Nie"],
  ["3139", "Lamb of God"],
  ["14135", "Disturbed"],
]);
*/
const mapCache = new Map();
//mapCache.set("3988097", "Falling In Reverse");
//mapCache.set("key", "value");
//
async function getArtistByLink(link) {
  const artist = await prisma.artist.findFirst({
    where: { link },
    select: {
      name: true,
      id_tidal: true,
    },
  });
  return artist; // Retorna { name: "...", id_tidal: "..." } o null si no existe
}

async function getTracksFOR() {
  let url =
    "/userCollections/203211601/relationships/tracks?include=tracks&countryCode=CO&locale=en-US";

  while (true) {
    console.log("INICIO O VOLVIO");
    const response = await client.get(url);
    const { data } = response;
    const { included } = data;

    for (let i = 0; i < included.length; i++) {
      const artistIDLINK = included[i].relationships.artists.links.self;

      // Primero verificamos si existe y obtenemos los datos
      const existingArtist = await getArtistByLink(artistIDLINK);

      if (!existingArtist) {
        console.log("CONSULTANDO A API");
        const artistID = artistIDLINK.match(/\/\d+.*$/)[0];
        const id = await getArtistIDfromTrack(artistID);

        console.log("ENTRANDO A CONDICIONAL MAPCACHE HAS");
        if (!mapCache.has(id)) {
          const name = await getArtisFromID(id);
          console.log("name:", name);

          await prisma.artist.create({
            data: {
              name,
              id_tidal: id,
              link: artistIDLINK,
            },
          });

          console.log("Insertado:", id, name);
          mapCache.set(String(id), name);
        }
      } else {
        console.log(
          "Ya existe en BD:",
          existingArtist.name,
          existingArtist.id_tidal,
        );
        // Agregar al cache si no está
        if (!mapCache.has(existingArtist.id_tidal)) {
          mapCache.set(String(existingArtist.id_tidal), existingArtist.name);
        }
      }

      await sleep(500);
    }

    // Verificar si hay siguiente página
    if (data.links?.next) {
      console.log("Siguiente página:", data.links.next);
      url = data.links.next;
    } else {
      console.log("No hay más páginas. FIN");
      break;
    }

    console.log("Caché actual:", mapCache);
  }
}

await getTracksFOR();
//"/userCollections/203211601/relationships/tracks?countryCode=CO&locale=en-US&include=tracks";
