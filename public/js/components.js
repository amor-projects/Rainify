import { MiToKm, toCelsius, units, getWeatherIcon, inchTomm, handleSuggestion, theme} from "./utils.js";

function createContainer (id, classNames, ...children) {
  const container = document.createElement('div');
  container.id = id;
  container.className = classNames;
  children.forEach((child) => {
    container.appendChild(child);
  })
  return container;
}

function createElement(value, classNames) {
  const valueELem = document.createElement('p');
  valueELem.textContent = value;
  valueELem.className = classNames;
  return valueELem;
}

function createLabeledCard(label, icon, value, classNames, description, child = null) {
  const container = document.createElement('div');
  container.id = `${label}-card`;
  container.className = `${classNames} card flex-column`;
  const labelElem = createElement(label, 'medium');
  const titleCard = createContainer(`${label}-title`, 'flex-row gray', icon, labelElem);
  const valueElem = createElement(value, `${label}-value large`);
  const descriptionElem = createElement(description, 'small');
  child ? container.append(titleCard, valueElem, child, descriptionElem) : container.append(titleCard, valueElem, descriptionElem);
  return container;
}
function createLabeledElement(id, label, value) {
  const labelElem = createElement(label, 'bold');
  const valueElem = createElement(value, 'value');
  return createContainer(id, 'flex-row', labelElem, valueElem);
}
function createAnHour (hour) {
  const time = hour.datetime.slice(0, 5);
  let temp = hour.temp;
  if (units.temp === '°C') {
    temp = toCelsius(temp);
  }
  temp = `${temp}${units.temp}`;
  hour.precip = hour.precip || 0;
  const precip = `${inchTomm(hour.precip)} mm`;
  let windspeed = hour.windspeed;
  const conditions = hour.conditions;
  if (units.speed === 'Km/h') {
    windspeed = MiToKm(windspeed);
  }
  const preciptype = hour.preciptype !== null ? hour.preciptype[0] : 'rain';
  const conditionsIcon = createIcon(`wi ${getWeatherIcon(hour.icon)}`);
  const precipIcon = createIcon(`wi wi-${preciptype}`);
  const windIcon = createIcon('wi wi-windy');
  const tempElem = createElement(temp, 'value' );
  const tempContainer = createContainer(`${hour.datetime}-temp-icon`, 'flex-row bold', conditionsIcon,  tempElem);
  const timeElem = createElement(time, 'bold large value');
  const precipElem = createElement(precip, 'value');
  const precipContainer = createContainer(`${hour.datetime}-precip-container`, 'flex-row', precipIcon, precipElem);
  const conditionsElem = createElement(conditions, 'value');
  const windspeedElem = createElement(`${windspeed}${units.speed}`, 'value');
  const windContainer = createContainer(`${hour.datetime}-wind-container`, 'flex-row', windIcon, windspeedElem);
  return createContainer(
    `${time}-hour`, 
    'flex-column card', 
    timeElem, 
    tempContainer, 
    precipContainer,
    windContainer, 
    conditionsElem
  );
}
function createButton(text, id,classNames, handleClick, tab) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = classNames;
  btn.id = id;
  btn.textContent = text;
  btn.onclick= (event) => handleClick(event.target, tab);
  return btn;
}
function createIcon(iconClass, id) {
  const icon = document.createElement('i');
  icon.id = id;
  icon.className = iconClass;
  return icon;
}
function createSearchSuggestionButton(feat) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'suggestion btn';
  btn.textContent = feat;
  btn.onclick = () => handleSuggestion(feat);
  return btn;
}
function createSearchSuggestionBox(features) {
  const featuresDom = [];
  for (const feat of features || []) {
    const searchSuggestionLine = createSearchSuggestionButton(feat);
    featuresDom.push(searchSuggestionLine);
  }
  return createContainer('search-suggestion-box', 'flex-column', ...featuresDom);
}

function renderRootSkeleton() {
  const body = document.body;
  if (!body.classList.contains('dark-theme') && theme.mode == 'dark') body.classList.add('dark-theme');
  const mainContainer = document.getElementById('main');
  const headerContainer = document.getElementById('header');
  const navTabs = document.getElementById('nav');

  // Keep the loading structure deliberately parallel to renderRoot/renderDay. This
  // prevents the page from jumping between the loading and loaded states.
  headerContainer.innerHTML = `
    <div id="location-container" class="flex-row skeleton-location" aria-hidden="true">
        <div class="skeleton-loading sk-text sk-location-name"></div>
        <div class="skeleton-loading sk-icon"></div>
        <div class="skeleton-loading sk-location-action"></div>
    </div>

    <div id="search" class="search flex-column">
        <div id="search-bar" class="skeleton-loading"></div>
        <div id="search-box"></div>
    </div>

    <div id="toggles" class="flex-row skeleton-toggle-group" aria-hidden="true">
        <div class="skeleton-loading sk-icon"></div>
        <div class="skeleton-loading sk-icon"></div>
    </div>
    <div id="units-toggle" class="flex-row skeleton-toggle-group" aria-hidden="true">
        <div class="skeleton-loading sk-icon"></div>
        <div class="skeleton-loading sk-icon"></div>
    </div>

  `;

  navTabs.innerHTML = `
    <div class="nav-btn skeleton-loading skeleton-tab" aria-hidden="true"></div>
    <div class="nav-btn skeleton-loading skeleton-tab" aria-hidden="true"></div>
    <div class="nav-btn skeleton-loading skeleton-tab skeleton-tab-wide" aria-hidden="true"></div>
  `;

  const createGridCard = (id, extra = '') => `
    <div id="${id}-container">
      <div class="card flex-column skeleton-card">
        <div class="flex-row gray skeleton-card-title">
          <div class="skeleton-loading sk-mini-icon"></div>
          <div class="skeleton-loading sk-text sk-label"></div>
        </div>
        <div class="skeleton-loading sk-text sk-value"></div>
        ${extra}
        <div class="skeleton-loading sk-text sk-description"></div>
      </div>
    </div>
  `;

  const createHourCard = () => `
    <div class="flex-column card skeleton-hour-card">
      <div class="skeleton-loading sk-text sk-hour-time"></div>
      <div class='flex-row skeleton-hour-line'>
        <div class="skeleton-loading sk-mini-icon"></div>
        <div class="skeleton-loading sk-text sk-hour-value"></div>
      </div>
      <div class='flex-row skeleton-hour-line'>
        <div class="skeleton-loading sk-mini-icon"></div>
        <div class="skeleton-loading sk-text sk-hour-value"></div>
      </div>
      <div class='flex-row skeleton-hour-line'>
        <div class="skeleton-loading sk-mini-icon"></div>
        <div class="skeleton-loading sk-text sk-hour-value"></div>
      </div>
      <div class="skeleton-loading sk-text sk-hour-condition"></div>
    </div>
  `;

  mainContainer.innerHTML  = `
    <div id="temp-and-description" class="flex-column card skeleton-hero">
      <div class="flex-row xl bold">
        <div class="skeleton-loading sk-hero-temp"></div>
        <div class="skeleton-loading sk-circle"></div>
      </div>
      <div id="low-high" class="flex-column">
         <div class="skeleton-loading sk-text sk-low-high"></div>
         <div class="skeleton-loading sk-text sk-low-high"></div>
      </div>
      <div class="skeleton-loading sk-text sk-hero-description"></div>
    </div>

    ${createGridCard('Feels')}
    ${createGridCard('Pressure')}
    ${createGridCard('Humidity')}
    ${createGridCard('Visibility')}
    ${createGridCard('Uv-index', '<div class="skeleton-loading sk-uv-bar"></div>')}
    ${createGridCard('Precipitation')}
    ${createGridCard('Wind-status', '<div class="skeleton-loading sk-detail-row"></div>')}
    ${createGridCard('Sun-rise-and-set', '<div class="skeleton-loading sk-detail-row"></div>')}

    <div id="hours-carousel" class="flex-row skeleton-hours">
      <div class="skeleton-loading sk-hours-button"></div>
      <div id="hours-container" class="flex-row" style="width: 100%;">
        ${Array(10).fill(0).map(() => createHourCard()).join('')}
      </div>
      <div class="skeleton-loading sk-hours-button"></div>
    </div>
  `;
}

export {
  createContainer, 
  createElement, 
  createLabeledElement, 
  createAnHour, 
  createButton,
  createLabeledCard,
  createIcon, 
  createSearchSuggestionBox,
  renderRootSkeleton,
};
