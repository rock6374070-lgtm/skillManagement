'use client'

import React from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export default function ReportExporter({
  targetRef,
  fileName = 'report.pdf',
}: {
  targetRef: React.RefObject<HTMLDivElement>
  fileName?: string
}) {
  async function exportPDF() {
    const el = targetRef.current
    if (!el) {
      alert('Target element not found')
      return
    }
    const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
      compress: true,
    })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pageWidth - 40
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    pdf.addImage(imgData, 'PNG', 20, 20, imgWidth, imgHeight)
    pdf.save(fileName)
  }

  return (
    <button className="px-3 py-1 border rounded hover:bg-neutral-50" onClick={exportPDF}>
      Export as PDF
    </button>
  )
}
