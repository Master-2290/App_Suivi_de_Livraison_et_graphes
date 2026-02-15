import React from "react"
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/react'
import './globals.css'

// On n'importe PLUS rien de 'next/font/google'

export const metadata: Metadata = {
  title: 'Optimisateur de Tournées de Livraison',
  description: 'Application de gestion et optimisation de tournées de livraison',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      {/* On utilise une font-family standard qui ne nécessite pas de chargement complexe */}
      <body style={{ fontFamily: 'Arial, sans-serif' }} className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}