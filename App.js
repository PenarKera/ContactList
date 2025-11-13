import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  SectionList, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Alert,
  TextInput,
  StatusBar 
} from 'react-native';

// Importimi i të dhënave
import CONTACT_DATA from './contact_sample_data.json'; 

const NEU_COLORS = {
  background: '#E0E5EC',    
  lightShadow: '#FFFFFF',    
  darkShadow: '#A3B1C6',     
  primary: '#5C6BC0',        
  textPrimary: '#333',
};

// Inicialet për avatar
const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ').filter(p => p.length > 0);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// Alert për kontaktet
const handleContactPress = (contact) => {
    Alert.alert(
        "Detajet e Kontaktit",
        `Emri: ${contact.name}\nTelefoni: ${contact.phone}\nEmail: ${contact.email}\nAdresa: ${contact.address}`,
        [{ text: "OK" }]
    );
};

// Avatar me foto ose iniciale
const ContactAvatar = ({ contact }) => (
    <View style={styles.avatarContainer}>
        {contact.avatar ? (
            <Image source={{ uri: contact.avatar }} style={styles.avatarImageNeumorph} />
        ) : (
            <View style={styles.initialsPlaceholder}>
                <Text style={styles.initialsText}>{getInitials(contact.name)}</Text>
            </View>
        )}
    </View>
);

// Secili kontakt
const ContactItem = ({ contact }) => {
    const [isPressed, setIsPressed] = useState(false);
    const cardStyle = {
        shadowColor: NEU_COLORS.darkShadow,
        shadowOffset: isPressed ? { width: -2, height: -2 } : { width: 5, height: 5 },
        shadowOpacity: isPressed ? 0.7 : 1, 
        shadowRadius: isPressed ? 3 : 10,
        elevation: isPressed ? 3 : 10,
    };

    return (
      <TouchableOpacity 
        style={[styles.itemNeumorphCard, cardStyle]} 
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        onPress={() => handleContactPress(contact)}
        activeOpacity={1} 
      >
        <ContactAvatar contact={contact} />
        <View style={styles.textContainer}>
          <Text style={styles.name}>{contact.name}</Text>
          <Text style={styles.phone}>{contact.phone}</Text>
          <Text style={styles.email}>{contact.email}</Text>
        </View>
      </TouchableOpacity>
    );
};

// Organizimi sipas inicialeve
const organizeContactsBySection = (data) => {
    const sectionsMap = data.reduce((acc, contact) => {
        const firstLetter = contact.name[0].toUpperCase();
        if (!acc[firstLetter]) acc[firstLetter] = [];
        acc[firstLetter].push(contact);
        return acc;
    }, {});

    return Object.keys(sectionsMap)
        .sort()
        .map(key => ({ title: key, data: sectionsMap[key] }));
};

// Komponenti kryesor
const ContactList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const filteredContacts = useMemo(() => 
    CONTACT_DATA.filter(contact => contact.name.toLowerCase().includes(searchTerm.toLowerCase()))
  , [searchTerm]);

  const allSections = useMemo(() => organizeContactsBySection(filteredContacts), [filteredContacts]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={NEU_COLORS.background} />

      <Text style={styles.mainHeaderTitle}>Kontaktet</Text>
      
      {/* Kutia e kërkimit me buton Clear */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 15, marginBottom: 10 }}>
        <TextInput
          style={[styles.searchInputNeumorph, isSearchFocused && styles.searchInputFocused, { flex: 1 }]}
          placeholder="Kërko kontakte..."
          placeholderTextColor={NEU_COLORS.darkShadow}
          value={searchTerm}
          onChangeText={setSearchTerm}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
        />
        {searchTerm.length > 0 && (
          <TouchableOpacity onPress={() => setSearchTerm('')} style={{ marginLeft: 10 }}>
            <Text style={{ color: NEU_COLORS.primary, fontWeight: 'bold' }}>X</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Shfaq numrin e rezultateve */}
      <Text style={{ marginLeft: 20, marginBottom: 5, color: NEU_COLORS.textPrimary }}>
        Rezultatet: {filteredContacts.length}
      </Text>

      {/* SectionList */}
      <SectionList
        sections={allSections}
        renderItem={({ item }) => <ContactItem contact={item} />}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section: { title, data } }) => (
            <Text style={styles.sectionHeader}>{title} ({data.length})</Text>
        )}
        contentContainerStyle={{ paddingBottom: 30 }}
      />

      {/* Mesazh kur nuk gjenden rezultate */}
      {filteredContacts.length === 0 && searchTerm.length > 0 && (
        <Text style={styles.noResultsText}>
          Nuk u gjetën kontakte për "{searchTerm}".
        </Text>
      )}
    </View>
  );
};

// Stilizimi
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: NEU_COLORS.background },
  mainHeaderTitle: { fontSize: 28, fontWeight: '700', color: NEU_COLORS.textPrimary, marginTop: 50, marginBottom: 10, paddingHorizontal: 15 },
  searchInputNeumorph: { height: 50, borderRadius: 15, paddingHorizontal: 20, backgroundColor: NEU_COLORS.background, fontSize: 16, color: NEU_COLORS.textPrimary, shadowColor: NEU_COLORS.darkShadow, shadowOffset: { width: 6, height: 6 }, shadowOpacity: 1, shadowRadius: 10, elevation: 10 },
  searchInputFocused: { shadowOffset: { width: -2, height: -2 }, shadowColor: NEU_COLORS.lightShadow, shadowOpacity: 1, elevation: 5 },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', color: NEU_COLORS.primary, backgroundColor: NEU_COLORS.background, paddingHorizontal: 10, paddingVertical: 8, marginTop: 15, marginBottom: 5, borderRadius: 10, opacity: 0.9, alignSelf: 'flex-start' },
  itemNeumorphCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: NEU_COLORS.background, padding: 18, marginVertical: 8, borderRadius: 15 },
  avatarContainer: { width: 60, height: 60, borderRadius: 30, marginRight: 15, backgroundColor: NEU_COLORS.background, padding: 2, shadowColor: NEU_COLORS.darkShadow, shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 5, elevation: 5, justifyContent: 'center', alignItems: 'center' },
  avatarImageNeumorph: { width: '100%', height: '100%', borderRadius: 30 },
  initialsPlaceholder: { width: '100%', height: '100%', borderRadius: 30, backgroundColor: NEU_COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  initialsText: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  textContainer: { flex: 1 },
  name: { fontSize: 18, fontWeight: '700', color: NEU_COLORS.primary },
  phone: { fontSize: 13, color: NEU_COLORS.textPrimary, opacity: 0.8, marginTop: 2 },
  email: { fontSize: 13, color: NEU_COLORS.textPrimary, opacity: 0.6 },
  noResultsText: { textAlign: 'center', marginTop: 20, fontSize: 16, color: NEU_COLORS.textPrimary, opacity: 0.8 },
});

export default ContactList;
