import { useTranslation } from 'react-i18next';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FiChevronDown } from 'react-icons/fi';

const regionCodes = {
  "Afghanistan": 'AF',
  "Albania": 'AL',
  "Algeria": 'DZ',
  "Andorra": 'AD',
  "Angola": 'AO',
  "Antigua and Barbuda": 'AG',
  "Argentina": 'AR',
  "Armenia": 'AM',
  "Australia": 'AU',
  "Austria": 'AT',
  "Azerbaijan": 'AZ',
  "Bahamas": 'BS',
  "Bahrain": 'BH',
  "Bangladesh": 'BD',
  "Barbados": 'BB',
  "Belarus": 'BY',
  "Belgium": 'BE',
  "Belize": 'BZ',
  "Benin": 'DY',
  "Bhutan": 'BT',
  "Bolivia": 'BO',
  "Bosnia and Herzegovina": 'BA',
  "Botswana": 'BW',
  "Brazil": 'BR',
  "Brunei": 'BN',
  "Bulgaria": 'BG',
  "Burkina Faso": 'HV',
  "Burundi": 'BI',
  "Cabo Verde": 'CV',
  "Cambodia": 'KH',
  "Cameroon": 'CM',
  "Canada": 'CA',
  "Central African Republic": 'CF',
  "Chad": 'TD',
  "Chile": 'CL',
  "China": 'CN',
  "Colombia": 'CO',
  "Comoros": 'KM',
  "Congo": 'CG',
  "Costa Rica": 'CR',
  "Croatia": 'HR',
  "Cuba": 'CU',
  "Cyprus": 'CY',
  "Czech Republic": 'CZ',
  "Denmark": 'DK',
  "Djibouti": 'DJ',
  "Dominica": 'DM',
  "Dominican Republic": 'DO',
  "Ecuador": 'EC',
  "Egypt": 'EG',
  "El Salvador": 'SV',
  "Equatorial Guinea": 'GQ',
  "Eritrea": 'ER',
  "Estonia": 'EE',
  "Eswatini": 'SZ',
  "Ethiopia": 'ET',
  "Fiji": 'FJ',
  "Finland": 'FI',
  "France": 'FX',
  "Gabon": 'GA',
  "Gambia": 'GM',
  "Georgia": 'GE',
  "Germany": 'DE',
  "Ghana": 'GH',
  "Greece": 'GR',
  "Grenada": 'GD',
  "Guatemala": 'GT',
  "Guinea": 'GN',
  "Guinea-Bissau": 'GW',
  "Guyana": 'GY',
  "Haiti": 'HT',
  "Honduras": 'HN',
  "Hungary": 'HU',
  "Iceland": 'IS',
  "India": 'IN',
  "Indonesia": 'ID',
  "Iran": 'IR',
  "Iraq": 'IQ',
  "Ireland": 'IE',
  "Israel": 'IL',
  "Italy": 'IT',
  "Jamaica": 'JM',
  "Japan": 'JP',
  "Jordan": 'JO',
  "Kazakhstan": 'KZ',
  "Kenya": 'KE',
  "Kiribati": 'KI',
  "Korea, North": 'KP',
  "Korea, South": 'KR',
  "Kuwait": 'KW',
  "Kyrgyzstan": 'KG',
  "Laos": 'LA',
  "Latvia": 'LV',
  "Lebanon": 'LB',
  "Lesotho": 'LS',
  "Liberia": 'LR',
  "Libya": 'LY',
  "Liechtenstein": 'LI',
  "Lithuania": 'LT',
  "Luxembourg": 'LU',
  "Madagascar": 'MG',
  "Malawi": 'MW',
  "Malaysia": 'MY',
  "Maldives": 'MV',
  "Mali": 'ML',
  "Malta": 'MT',
  "Marshall Islands": 'MH',
  "Mauritania": 'MR',
  "Mauritius": 'MU',
  "Mexico": 'MX',
  "Micronesia": 'FM',
  "Moldova": 'MD',
  "Monaco": 'MC',
  "Mongolia": 'MN',
  "Montenegro": 'ME',
  "Morocco": 'MA',
  "Mozambique": 'MZ',
  "Myanmar": 'MM',
  "Namibia": 'NA',
  "Nauru": 'NR',
  "Nepal": 'NP',
  "Netherlands": 'NL',
  "New Zealand": 'NZ',
  "Nicaragua": 'NI',
  "Niger": 'NE',
  "Nigeria": 'NG',
  "North Macedonia": 'MK',
  "Norway": 'NO',
  "Oman": 'OM',
  "Pakistan": 'PK',
  "Palau": 'PW',
  "Palestine": 'PS',
  "Panama": 'PA',
  "Papua New Guinea": 'PG',
  "Paraguay": 'PY',
  "Peru": 'PE',
  "Philippines": 'PH',
  "Poland": 'PL',
  "Portugal": 'PT',
  "Qatar": 'QA',
  "Romania": 'RO',
  "Russia": 'SU',
  "Rwanda": 'RW',
  "Saint Kitts and Nevis": 'KN',
  "Saint Lucia": 'LC',
  "Saint Vincent and the Grenadines": 'VC',
  "Samoa": 'WS',
  "San Marino": 'SM',
  "Sao Tome and Principe": 'ST',
  "Saudi Arabia": 'SA',
  "Senegal": 'SN',
  "Serbia": 'YU',
  "Seychelles": 'SC',
  "Sierra Leone": 'SL',
  "Singapore": 'SG',
  "Slovakia": 'SK',
  "Slovenia": 'SI',
  "Solomon Islands": 'SB',
  "Somalia": 'SO',
  "South Africa": 'ZA',
  "South Sudan": 'SS',
  "Spain": 'ES',
  "Sri Lanka": 'LK',
  "Sudan": 'SD',
  "Suriname": 'SR',
  "Sweden": 'SE',
  "Switzerland": 'CH',
  "Syria": 'SY',
  "Taiwan": 'TW',
  "Tajikistan": 'TJ',
  "Tanzania": 'TZ',
  "Thailand": 'TH',
  "Timor-Leste": 'TP',
  "Togo": 'TG',
  "Tonga": 'TO',
  "Trinidad and Tobago": 'TT',
  "Tunisia": 'TN',
  "Turkey": 'TR',
  "Turkmenistan": 'TM',
  "Tuvalu": 'TV',
  "Uganda": 'UG',
  "Ukraine": 'UA',
  "United Arab Emirates": 'AE',
  "United Kingdom": 'UK',
  "United States": 'US',
  "Uruguay": 'UY',
  "Uzbekistan": 'UZ',
  "Vanuatu": 'VU',
  "Vatican City": 'VA',
  "Venezuela": 'VE',
  "Vietnam": 'VN',
  "Yemen": 'YE',
  "Zambia": 'ZM',
  "Zimbabwe": 'ZW'
};
const countriesList = Object.keys(regionCodes);

export default function CountryAutocomplete({ 
  value, 
  onChange, 
  className = "", 
  placeholder,
  required = false,
  name = "country"
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const names = useMemo(() => new Intl.DisplayNames(language, { type: 'region' }), [language]);
  const label = country => language !== 'en' && Object.hasOwn(regionCodes, country) ? names.of(regionCodes[country]) : country;
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const [filteredCountries, setFilteredCountries] = useState(countriesList);
  const wrapperRef = useRef(null);
  
  useEffect(() => {
    if (value !== undefined) {
      setSearchTerm(value);
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const text = e.target.value;
    setSearchTerm(text);
    setIsOpen(true);
    
    const filtered = countriesList.filter(country => 
      label(country).toLocaleLowerCase(language).includes(text.toLocaleLowerCase(language)) || country.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredCountries(filtered);
    
    if (onChange) {
      onChange({ target: { name, value: text } });
    }
  };

  const selectCountry = (country) => {
    setSearchTerm(country);
    setIsOpen(false);
    if (onChange) {
      onChange({ target: { name, value: country } });
    }
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <input
        type="text"
        value={label(searchTerm)}
        onChange={handleInputChange}
        onFocus={() => {
          setIsOpen(true);
          setFilteredCountries(countriesList);
        }}
        className={`${className} pr-10`}
        placeholder={placeholder || t('common.selectYourCountry')}
        required={required}
        name={name}
        autoComplete="off"
      />
      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center">
        <FiChevronDown className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-[99] w-full mt-1 bg-white border border-border rounded-xl shadow-xl max-h-56 overflow-y-auto py-1">
          {filteredCountries.length > 0 ? (
            filteredCountries.map((country, index) => (
              <div
                key={index}
                className="px-4 py-2.5 text-body hover:bg-[#084553] hover:text-white cursor-pointer transition-colors text-sm"
                onClick={() => selectCountry(country)}
              >
                {label(country)}
              </div>
            ))
          ) : (
            <div 
              className="px-4 py-2.5 text-body hover:bg-[#084553] hover:text-white cursor-pointer transition-colors text-sm"
              onClick={() => selectCountry(searchTerm)}
            >
              {t('common.keepCountry', { country: searchTerm })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
