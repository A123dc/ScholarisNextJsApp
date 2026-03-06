'use client'

import React from 'react'
import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
} from '@react-pdf/renderer'
import { Absence } from '@/types/studentmyabsencesTypes';

const laeticia = StyleSheet.create({
    page: {
        padding: 40,
        fontSize: 11,
        lineHeight: 1.4,
        fontFamily: 'Times-Roman'
    },
    title: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
        fontWeight: 'bold',
        textDecoration: 'underline',
        textTransform: 'uppercase',
    },
    table: {
        width: 'auto',
        borderStyle: 'solid',
        borderWidth: 1,
        borderColor: '#bfbfbf',
        marginBottom: 10,
        borderRadius: 5,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomColor: '#bfbfbf',
        borderBottomWidth: 1,
        minHeight: 25,
        alignItems: 'center',
    },
    tableHeader: {
        backgroundColor: '#f0f0f0',
        fontWeight: 'bold',
    },
    tableCol: {
        width: '25%',
        padding: 5,
        textTransform: 'uppercase',
    },
    tableCell: {
        fontSize: 9,
    }
});

interface Props {
    absence: Absence,
}

export default function AbsencePdf({ absence }: Props) {

    const formatTime = (isoString: string | null | undefined): string => {
        if (!isoString) return "—";
        const date = new Date(isoString);
        return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: 'UTC' });
    };

    return (
        <Document>
            <Page size="A4" style={laeticia.page}>
                <Text style={laeticia.title}>MES ABSENCES</Text>

                <View style={laeticia.table}>
                    {/* Header Table */}
                    <View style={[laeticia.tableRow, laeticia.tableHeader]}>
                        <View style={laeticia.tableCol}><Text>Date</Text></View>
                        <View style={laeticia.tableCol}><Text>UE / Cours</Text></View>
                        <View style={laeticia.tableCol}><Text>Horaires</Text></View>
                        <View style={laeticia.tableCol}><Text>Statut</Text></View>
                    </View>

                    {/* Student Absence Table */}
                    <View style={laeticia.tableRow}>
                        <View style={laeticia.tableCol}>
                            <Text style={laeticia.tableCell}>
                                {absence.recorded_at ? new Date(absence.recorded_at).toLocaleDateString("fr-FR") : "—"}
                            </Text>
                        </View>
                        <View style={laeticia.tableCol}>
                            <Text style={laeticia.tableCell}>{absence.course_unit_name || "—"}</Text>
                        </View>
                        <View style={laeticia.tableCol}>
                            <Text style={laeticia.tableCell}>
                                {`${formatTime(absence.start_time)} - ${formatTime(absence.end_time)}`}
                            </Text>
                        </View>
                        <View style={laeticia.tableCol}>
                            <Text style={laeticia.tableCell}>{absence.status_code || "—"}</Text>
                        </View>
                    </View>
                </View>
            </Page>
        </Document>
    );
}