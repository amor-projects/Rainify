import {currentLocation} from './utils.js';

const successLocation = async (position) => {
  const coords = position.coords;
  if (!coords || !Number.isFinite(coords.longitude) || !Number.isFinite(coords.latitude)) {
    throw new Error('Your device did not provide a usable location.');
  }

  const localityUrl = `/api/get_locality?longitude=${coords.longitude}&latitude=${coords.latitude}`;
  const response = await fetch(localityUrl);
  if (!response.ok) throw new Error('We could not turn your location into a forecast location.');

  const data = await response.json();
  const locality = data.locality || data.city || data.countryName;
  if (!locality) throw new Error('We could not find a nearby city for your location.');

  currentLocation.locality = locality;
  currentLocation.city = data.city || locality;
  currentLocation.countryName = data.countryName || '';
  return currentLocation;
}

const failureLocation = (error) => {
  if (error?.code === 1) return new Error('Location access was not allowed. You can still search for a city.');
  if (error?.code === 2) return new Error('Your location is unavailable right now. Please try again.');
  if (error?.code === 3) return new Error('Finding your location took too long. Please try again.');
  return new Error('We could not get your location. Please try again.');
}

const options = {
  enableHighAccuracy: true,
  timeout: 5000,
  maximumAge: 0
};

async function getGeoLocation () {
  if ("geolocation" in navigator) {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition((position) => {
        successLocation(position).then(resolve).catch(reject);
      }, (error) => {
        reject(failureLocation(error));
      }, options);
    });
  }
  throw new Error('This browser does not support location services. You can search for a city instead.');
}

export default getGeoLocation;
