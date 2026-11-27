const raw = `
Attock|Attock;Hassan Abdal;Fateh Jang;Jand;Pindi Gheb;Hazro
Bahawalnagar|Bahawalnagar;Fort Abbas;Chishtian;Haroonabad;Minchinabad
Bahawalpur|Bahawalpur City;Bahawalpur Saddar;Ahmadpur East;Hasilpur;Yazman;Khairpur Tamewali
Bhakkar|Bhakkar;Darya Khan;Mankera;Kalur Kot
Chakwal|Chakwal;Choa Saidan Shah;Kallar Kahar
Chiniot|Chiniot;Lalian;Bhowana
Dera Ghazi Khan|Dera Ghazi Khan;Kot Chutta
Faisalabad|Faisalabad City;Faisalabad Saddar;Chak Jhumra;Jaranwala;Samundri;Tandlianwala
Gujranwala|Gujranwala City;Gujranwala Saddar;Kamoke;Nowshera Virkan
Gujrat|Gujrat;Kharian;Sarai Alamgir
Hafizabad|Hafizabad;Pindi Bhattian
Jhang|Jhang;Shorkot;Ahmadpur Sial;18-Hazari
Jhelum|Jhelum;Pind Dadan Khan;Sohawa;Dina
Kasur|Kasur;Kot Radha Kishan;Chunian;Pattoki
Khanewal|Khanewal;Mian Channu;Kabirwala;Jahanian
Khushab|Khushab;Noorpur;Quaidabad;Naushera
Kot Addu|Kot Addu;Chowk Sarwar Shaheed
Lahore|Lahore City;Lahore Cantt;Model Town;Shalimar;Raiwind;Allama Iqbal;Nishtar;Saddar;Wahga;Ravi
Layyah|Layyah;Karor Lal Esan;Choubara
Lodhran|Lodhran;Dunyapur;Kahror Pacca
Mandi Bahauddin|Mandi Bahauddin;Phalia;Malakwal
Mianwali|Mianwali;Isa Khel;Piplan
Multan|Multan City;Multan Saddar;Shujabad;Jalalpur Pirwala
Murree|Murree;Kotli Sattian
Muzaffargarh|Muzaffargarh;Alipur;Jatoi
Nankana Sahib|Nankana Sahib;Shahkot;Sangla Hill
Narowal|Narowal;Shakargarh;Zafarwal
Okara|Okara;Renala Khurd;Depalpur
Pakpattan|Pakpattan;Arifwala
Rahim Yar Khan|Rahim Yar Khan;Sadiqabad;Liaqatpur;Khanpur
Rajanpur|Rajanpur;Jampur;Rojhan
Rawalpindi|Rawalpindi Saddar;Rawalpindi Cantt;Rawalpindi City;Kahuta;Taxila;Kallar Syedan;Gujar Khan
Sahiwal|Sahiwal;Chichawatni
Sargodha|Sargodha;Sillanwali;Bhalwal;Kot Momin;Shahpur;Sahiwal;Bhera
Sheikhupura|Sheikhupura;Ferozewala;Muridke;Sharaqpur;Safdarabad
Sialkot|Sialkot;Daska;Pasrur;Sambrial
Talagang|Talagang;Lawa
Taunsa|Taunsa;Vehova;Koh-e-Suleman
Toba Tek Singh|Toba Tek Singh;Gojra;Kamalia;Pir Mahal
Vehari|Vehari;Mailsi;Burewala
Wazirabad|Wazirabad;Alipur Chatha
`

// Preliminary administrative reference data only.
// Tehsil names must be reconciled with current official records.
export const PUNJAB_DISTRICT_TEHSILS: Record<string, string[]> =
  Object.fromEntries(
    raw.trim().split("\n").map((line) => {
      const [district, tehsils] = line.trim().split("|")
      return [district, tehsils.split(";")]
    })
  )

export const PUNJAB_DISTRICTS =
  Object.keys(PUNJAB_DISTRICT_TEHSILS).sort((a, b) =>
    a.localeCompare(b)
  )