import { getPoetryAnalysis, streamPoetryAnalysis, imagePromptGenerator, wordMeaningGenerator } from "@/backend/controllers/ai.controller";
import { NextResponse } from "next/server";

const routeMap = {
    "analyze": getPoetryAnalysis,
    "stream": streamPoetryAnalysis,
    "aks-e-shayari": imagePromptGenerator,
    "wordMeaning": wordMeaningGenerator
};

export async function POST(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    try{
        const routeKey = slug[0];

        if (routeMap[routeKey]) {
            return await routeMap[routeKey](request);
        }
        
        return NextResponse.json({ message: "Route not found" }, { status: 404 });
    } catch (error) {
        return NextResponse.json({ message: "An error occurred while processing the request" }, { status: 500 });
    }
}