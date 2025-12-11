'use client'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import Link from 'next/link'
import { Button } from "@/components/ui/button"

// --- 🔧 FIX : Icônes Leaflet disparues ---
// Par défaut, Leaflet perd ses icônes dans React. On les force ici.
const iconUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png'
const iconRetinaUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png'
const shadowUrl = 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png'

const customIcon = L.icon({
    iconUrl: iconUrl,
    iconRetinaUrl: iconRetinaUrl,
    shadowUrl: shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
})

interface Internship {
    id: string
    title: string
    company_name: string
    lat: number | null
    lng: number | null
}

export default function MapComponent({ internships }: { internships: Internship[] }) {
    // Centre par défaut (Paris), tu pourras changer ça pour ta ville
    const defaultCenter: [number, number] = [48.8566, 2.3522] 

    // On filtre pour ne garder que les offres qui ont bien un GPS
    const validInternships = internships.filter(i => i.lat && i.lng)

    return (
        <MapContainer 
            center={defaultCenter} 
            zoom={13} 
            style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {validInternships.map((offer) => (
                <Marker 
                    key={offer.id} 
                    position={[offer.lat!, offer.lng!]} 
                    icon={customIcon}
                >
                    <Popup>
                        <div className="text-center p-1">
                            <h3 className="font-bold text-sm mb-1">{offer.title}</h3>
                            <p className="text-xs text-slate-500 mb-2">{offer.company_name}</p>
                            <Link href={`/jeunes/stage/${offer.id}`}>
                                <Button size="sm" className="h-6 text-xs w-full bg-blue-600">Voir</Button>
                            </Link>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    )
}