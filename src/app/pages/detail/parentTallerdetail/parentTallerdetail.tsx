"use client";
import React from "react";
import { Box , Stack} from "@mui/material";
import Nav from "@/componets/Navbar/Navbar";
import TallerParentsDetail from "@/componets/ParentsTaller/detailparentsTaller";
import SidePanel from "@/componets/SidePanel/SidePanel";
import type { Taller } from "@/types/Taller";

export default function DetailTalleresPageClient({ talleres }: { talleres: Taller | null }) {

    const id = talleres?._id ?? (talleres as any)?.id ?? 1;

    return (
        <Box>
            <Nav />
             <Box
                            sx={{
                                minHeight: "100vh",
                                pl: { xs: 4, md: 14 },
                                pr: 4,
                                pt: 4,
                            }}
                        >
            <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={4}
                justifyContent="space-between"
                alignItems="flex-start"
            >            <TallerParentsDetail id={id} />
                <Box flexShrink={0} width={{ xs: "100%", md: 350 }}>

                    <SidePanel />
                </Box>
            </Stack>
        </Box>
        </Box>
    );
}