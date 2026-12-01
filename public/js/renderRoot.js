import { createButton, createContainer, createElement, createIcon, createSearchSuggestionBox} from "./components.js";
import { renderDay} from "./renderDay.js";
import { renderNext12Days } from "./renderNext12Days.js";
import { currentLocation, weather, getSearchSuggestions, theme, units, currentTab, getPinnedLocations, togglePinnedLocation} from "./utils.js";
import {fetchCurrentLocationWeather, fetchWeather} from "./main.js";

const body = document.querySelector('body');
const header = document.querySelector('#header');
const main = document.querySelector('#main');

function handleNavBtn(btn, tab) {
  if (btn.id === 'today-tab' && tab !== 'today') {
    main.classList.add('fade-out');
    setTimeout(() => {
      console.log (`Swtiching tabs to today-tab`);
      currentTab.tab = 'today';
      renderRoot(weather);
    }, 500);
  } else if (btn.id === 'tomorrow-tab' && tab !== 'tomorrow') {
    main.classList.add('fade-out');
    setTimeout(() => {
      console.log (`Swtiching tabs to tomrrow-tab`);
      currentTab.tab = 'tomorrow'
      renderRoot(weather);
    }, 500);
  } else if (btn.id === 'next-12-days' && tab !== 'next12Days') {
    main.classList.add('fade-out');
    setTimeout(() => {
      console.log (`Swtiching tabs to next-12-days-tab`);
      currentTab.tab = 'next12Days'
      renderRoot( weather)
    }, 500);
  }
}

function renderTabs(tab){
  const todayTab = createButton('Today', 'today-tab', 'nav-btn', handleNavBtn, tab);
  const tomorrowTab = createButton('Tomorrow', 'tomorrow-tab', 'nav-btn', handleNavBtn, tab);
  const next12DaysTab = createButton('Next 12 Days', 'next-12-days', 'nav-btn', handleNavBtn, tab);
  if (tab === 'tomorrow') {
    tomorrowTab.classList.add('active-tab');
  } else if (tab === 'next12Days') {
    next12DaysTab.classList.add('active-tab');
  } else {
    todayTab.classList.add('active-tab');
  }
  const nav = document.getElementById('nav');
  nav.replaceChildren();
  nav.append(todayTab, tomorrowTab, next12DaysTab);
}

function renderLocation(currentLocation){
  const parent = document.querySelector('#location-container');
  const locationString = `${currentLocation.locality}`;
  const locationElem = createElement(locationString, 'large bold');
  const pinButton = document.createElement('button');
  pinButton.type = 'button';
  pinButton.className = 'pin-location btn';
  pinButton.setAttribute('aria-label', 'Pin this location');
  const isPinned = getPinnedLocations().some(location => location.toLowerCase() === locationString.toLowerCase());
  pinButton.textContent = isPinned ? '★' : '☆';
  pinButton.title = isPinned ? 'Unpin location' : 'Pin location';
  pinButton.addEventListener('click', () => {
    togglePinnedLocation(locationString);
    renderLocation(currentLocation);
  });
  const nearbyButton = document.createElement('button');
  nearbyButton.type = 'button';
  nearbyButton.className = 'location-action btn';
  nearbyButton.setAttribute('aria-label', 'Use my current location');
  nearbyButton.innerHTML = `
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="5.5"></circle>
      <path d="M12 2.75v3M12 18.25v3M21.25 12h-3M5.75 12h-3"></path>
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"></circle>
    </svg>
    <span>Use my location</span>`;
  nearbyButton.title = 'Show weather for your current location';
  nearbyButton.addEventListener('click', async () => {
    const originalContent = nearbyButton.innerHTML;
    nearbyButton.disabled = true;
    nearbyButton.classList.add('is-locating');
    nearbyButton.textContent = 'Finding you…';
    try {
      await fetchCurrentLocationWeather();
    } catch (error) {
      nearbyButton.disabled = false;
      nearbyButton.classList.remove('is-locating');
      nearbyButton.textContent = 'Location unavailable';
      nearbyButton.title = error.message || 'Try using your location again';
      setTimeout(() => {
        if (nearbyButton.isConnected) {
          nearbyButton.innerHTML = originalContent;
          nearbyButton.title = 'Show weather for your current location';
        }
      }, 3600);
    }
  });
  if (!parent) {
    const locationContainer = createContainer('location-container', 'flex-row', locationElem, pinButton, nearbyButton);
    header.appendChild(locationContainer);
  } else {
    parent.replaceChildren();
    parent.append(locationElem, pinButton, nearbyButton);
  }
}

function renderSearchSuggestionBox(searchSuggestions) {
  const searchBox = document.getElementById('search-box');
  if (searchSuggestions !== null) {
  const searchSuggestionsDom = createSearchSuggestionBox(searchSuggestions);
  if (searchBox) {
    searchBox.replaceChildren();
    searchBox.append(searchSuggestionsDom);
  }
  }
}

function renderSearchBar(){
  const parent = document.querySelector('#search');
  const searchBox = document.createElement('div');
  searchBox.id = 'search-box';
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'search-input ';
  const searchBtn = document.createElement('button');
  searchBtn.type = 'button';
  searchBtn.className = 'search-btn btn';
  searchBtn.innerHTML = `<svg width="24px" height="24px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g id="paper_plane">
      <path id="Vector" d="M10.3078 13.6923L15.1539 8.84619M20.1113 5.88867L16.0207 19.1833C15.6541 20.3747 15.4706 20.9707 15.1544 21.1683C14.8802 21.3396 14.5406 21.3683 14.2419 21.2443C13.8975 21.1014 13.618 20.5433 13.0603 19.428L10.4694 14.2461C10.3809 14.0691 10.3366 13.981 10.2775 13.9043C10.225 13.8363 10.1645 13.7749 10.0965 13.7225C10.0215 13.6647 9.93486 13.6214 9.76577 13.5369L4.57192 10.9399C3.45662 10.3823 2.89892 10.1032 2.75601 9.75879C2.63207 9.4601 2.66033 9.12023 2.83169 8.84597C3.02928 8.52974 3.62523 8.34603 4.81704 7.97932L18.1116 3.88867C19.0486 3.60038 19.5173 3.45635 19.8337 3.57253C20.1094 3.67373 20.3267 3.89084 20.4279 4.16651C20.544 4.48283 20.3999 4.95126 20.1119 5.88729L20.1113 5.88867Z" stroke="#888888" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    </svg>`
  searchBtn.addEventListener('click', () => {
    const search = document.querySelector('.search-input');
    const value = search.value;
    if (value && value !== currentLocation.locality) {
      clearTimeout(_suggestionTimer);
      suggestionController?.abort();
      suggestionRequestId += 1;
      searchBox.replaceChildren();
      currentLocation.locality = value;
      currentLocation.countryName = "";
      fetchWeather(currentLocation.locality);
    }
  });
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      searchBtn.click();
      return;
    }
    if (event.key === 'Escape') {
      searchBox.replaceChildren();
      return;
    }
  });

  let _suggestionTimer = null;
  let suggestionController = null;
  let suggestionRequestId = 0;
  searchInput.addEventListener('input', (event) => {
    clearTimeout(_suggestionTimer);
    suggestionController?.abort();
    const requestId = ++suggestionRequestId;
    const value = event.target.value;
    if (!value) {
      searchBox.replaceChildren();
      return;
    }
    _suggestionTimer = setTimeout(() => {
      suggestionController = new AbortController();
      getSearchSuggestions(value, suggestionController.signal)
        .then((suggestions) => {
          if (requestId === suggestionRequestId && searchInput.value === value) {
            renderSearchSuggestionBox(suggestions);
          }
        })
        .catch((error) => {
          if (error.name !== 'AbortError' && requestId === suggestionRequestId) {
            renderSearchSuggestionBox(['Nothing Here']);
            console.error(error.message);
          }
        });
    }, 140);
  });
  const searchBar = createContainer('search-bar', 'search-bar flex-row', searchInput, searchBtn);
  if (!parent) {
  const search = createContainer('search', 'search flex-column', searchBar, searchBox);
  header.appendChild(search);
  } else {
    parent.replaceChildren();
    parent.append(searchBar, searchBox);
  }
}
function renderToggle(theme){
  const parent = document.querySelector('#toggles');
  
  const lightBtn = document.createElement('button');
  lightBtn.type = 'button';
  lightBtn.id = 'light-toggle';
  const sunIcon = createIcon('wi wi-day-sunny', 'light-toggle');
  lightBtn.appendChild(sunIcon);
  const darkBtn = document.createElement('button');
  darkBtn.type = 'button';
  darkBtn.id = 'dark-toggle';
  const moonIcon = createIcon('wi wi-night-clear', 'dark-toggle');
  darkBtn.appendChild(moonIcon);
  darkBtn.className = 'toggle btn';
  lightBtn.className = 'toggle btn';
  if (theme.mode === 'light') {
    lightBtn.classList.add('active-toggle');
  } else {
    darkBtn.classList.add('active-toggle');
    if (!body.classList.contains('dark-theme')) body.classList.add('dark-theme');
  } 
  lightBtn.addEventListener('click', () => {
    body.classList.remove('dark-theme');
    body.classList.add('light-theme');
    theme.mode = 'light';
    localStorage.setItem('rainify:theme', 'light');
    if (!lightBtn.classList.contains('active-toggle')) lightBtn.classList.add('active-toggle');
    darkBtn.classList.remove('active-toggle');
  })
  darkBtn.addEventListener('click', () => {
    theme.mode = 'dark';
    body.classList.remove('light-theme');
    localStorage.setItem('rainify:theme', 'dark');
    if (!body.classList.contains('dark-theme')) body.classList.add('dark-theme');
    if (!darkBtn.classList.contains('active-toggle')) darkBtn.classList.add('active-toggle');
    lightBtn.classList.remove('active-toggle')
  })
  if (!parent) {
    const toggles = createContainer('toggles', 'flex-row', lightBtn, darkBtn);
    header.appendChild(toggles);
  } else {
    parent.replaceChildren();
    parent.append(lightBtn, darkBtn)
  }
  
}

function renderUnitToggle () {
  const parent = document.getElementById('units-toggle');
  const cBtn = document.createElement('button');
  cBtn.type = 'button';
  cBtn.textContent = '°C';
  const fBtn = document.createElement('button');
  fBtn.type = 'button';
  fBtn.textContent = '°F';
  cBtn.className = 'toggle btn';
  fBtn.className = 'toggle btn';
  units.current  === 'metric' ? cBtn.classList.add('active-toggle') : fBtn.classList.add('active-toggle')
  cBtn.addEventListener('click', () => {
    units.setUnit('metric');
    const root = document.getElementById('root');
    if (!root.classList.contains('fade-out-slow')) root.classList.add('fade-out-slow');
    setTimeout(() => {
      root.classList.remove('fade-out-slow');
      renderRoot(weather);
    }, 500);
  })
  fBtn.addEventListener('click', () => {
    units.setUnit('us');
    const root = document.getElementById('root');
    if (!root.classList.contains('fade-out-slow')) root.classList.add('fade-out-slow');
    setTimeout(() => {
      root.classList.remove('fade-out-slow');
      renderRoot(weather);
    }, 500);
  })

  if (!parent) {
    const unitsToggle = createContainer('units-toggle', 'flex-row bold', cBtn, fBtn);
    header.append(unitsToggle);
  } else {
    parent.replaceChildren();
    parent.append(cBtn, fBtn);
  }
}

function renderPinnedLocations() {
  const existing = document.getElementById('pinned-locations');
  if (existing) existing.remove();
  const pinned = getPinnedLocations();
  if (!pinned.length) return;

  const select = document.createElement('select');
  select.id = 'pinned-locations';
  select.className = 'btn pinned-locations';
  select.setAttribute('aria-label', 'Pinned locations');
  const placeholder = document.createElement('option');
  placeholder.textContent = 'Pinned';
  placeholder.value = '';
  select.appendChild(placeholder);
  pinned.forEach(location => {
    const option = document.createElement('option');
    option.value = location;
    option.textContent = location;
    select.appendChild(option);
  });
  select.addEventListener('change', () => {
    if (!select.value) return;
    currentLocation.locality = select.value;
    fetchWeather(select.value);
    select.value = '';
  });
  header.appendChild(select);
}

function renderHeader(currentLocation){
  // Other Stuff like trace me button
  renderLocation(currentLocation);
  renderSearchBar();
  renderToggle(theme);
  renderUnitToggle();
  renderPinnedLocations();
  document.querySelector('#profile')?.remove();
}

function renderRoot(weather) {
  const tab = currentTab.tab;
  const root = document.getElementById('root');
  root.classList.remove('fade-out-slow');
  main.classList.remove('fade-out');
  renderHeader(currentLocation);
  renderTabs(tab);
  if (tab === 'today') {
    renderDay('today', weather.current, weather.today, weather.tomorrow);
  } else if (tab === 'tomorrow') {
    renderDay('tomorrow','','', weather.tomorrow);
  } else if (tab === 'next12Days') {
    renderNext12Days(weather.next12Days);
  } else {
    console.error("Invalid Tab option falling back to Today tab");
    renderDay('today', weather.current, weather.today);
  }
}

export {renderRoot};
