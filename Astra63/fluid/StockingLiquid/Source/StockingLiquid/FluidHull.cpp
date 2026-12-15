#include "FluidHull.h"

namespace Knit
{
void FFluidHull::Extract(const FDrop& Body,const FFabric& Fabric,double PixelRadius)
{
    Points.Reset(); Normals.Reset(); Indices.Reset(); Shadow.Reset();
    Columns=Rows=0;
    if(Body.Fluid.IsEmpty()) return;
    const auto Bed=Fabric.Sample(Body.UV,Body.Inner);
    const FVector Up=Body.Air?FVector::UpVector:Bed.N;
    const FVector Right=Body.Air?FVector::ForwardVector:(Bed.Dv^Up).GetSafeNormal();
    const FVector Forward=Up^Right;
    const double Pitch=Body.Pitch;
    const int Count=Body.Fluid.Num();
    TArray<FVector3f> Sources;
    Sources.Reserve(Count);
    FVector3f Extent=FVector3f::ZeroVector;
    for(const auto& A:Body.Fluid)
    {
        const FVector Local=(A.P-Body.P)/Pitch;
        const FVector3f X(float(Local|Right),float(Local|Forward),float(Local|Up));
        Sources.Add(X);
        Extent=Extent.ComponentMax(X.GetAbs());
    }
    // The camera controls sampling error only. Surface and normal are both
    // recovered from the world-space field. No orientation faces the eye.
    const float Target=PixelRadius>115?.275f:(PixelRadius>50?.32f:(PixelRadius>21?.38f:(PixelRadius>8?.8f:1.12f)));
    const float Cell=FMath::Max(Target,Extent.GetMax()/52.f);
    const float Support=Count<12?1.75f:2.68f;
    const float Level=Count<12?.195f:.37f;
    auto Size=[&](float E){ return 2*FMath::CeilToInt((E+Support)/Cell)+5; };
    const int NX=Size(Extent.X),NY=Size(Extent.Y),NZ=Size(Extent.Z);
    const int Stride=NX*NY,Total=Stride*NZ;
    const FVector3f Middle(float(NX/2),float(NY/2),float(NZ/2));
    const float Reach=Support/Cell, Inv=1.f/(Reach*Reach);
    const float Scale=315.f/(64.f*UE_PI*Support*Support*Support);
    TArray<float> Field;
    Field.SetNumZeroed(Total);
    for(int I=0;I<Count;++I)
    {
        const FVector3f X=Middle+Sources[I]/Cell;
        const float Mass=Scale*float(Body.Fluid[I].Volume/(Pitch*Pitch*Pitch));
        const int X0=FMath::CeilToInt(X.X-Reach),X1=FMath::FloorToInt(X.X+Reach);
        const int Y0=FMath::CeilToInt(X.Y-Reach),Y1=FMath::FloorToInt(X.Y+Reach);
        const int Z0=FMath::CeilToInt(X.Z-Reach),Z1=FMath::FloorToInt(X.Z+Reach);
        for(int K=Z0;K<=Z1;K++) for(int J=Y0;J<=Y1;J++)
        {
            const float Q=1.f-Inv*(FMath::Square(K-X.Z)+FMath::Square(J-X.Y));
            if(Q<=0) continue;
            float* Row=Field.GetData()+K*Stride+J*NX;
            for(int L=X0;L<=X1;L++)
            {
                const float Wt=FMath::Max(0.f,Q-Inv*FMath::Square(L-X.X));
                Row[L]+=Mass*Wt*Wt*Wt;
            }
        }
    }

    // A projection of the same density yields a soft shadow with the actual
    // footprint, including the two lobes during coalescence. The material
    // expects a normalized radial falloff in its contact channel.
    if(!Body.Air)
    {
        const int StepXY=FMath::Max(1,FMath::RoundToInt(1.15f/Cell));
        Columns=(NX-1)/StepXY; Rows=(NY-1)/StepXY;
        Shadow.Reserve((Columns+1)*(Rows+1));
        for(int Y=0;Y<=Rows;++Y) for(int X=0;X<=Columns;++X)
        {
            const int I=X*StepXY,J=Y*StepXY;
            float Depth=0;
            for(int K=1;K<NZ-1;++K) Depth+=Field[K*Stride+J*NX+I];
            const float Coverage=FMath::Clamp(float(Depth*(Cell*Pitch)/(1.6*Body.Radius)),0.f,1.f);
            const FVector Offset=(Right*(I-Middle.X)+Forward*(J-Middle.Y))*(Pitch*Cell);
            const auto S=Fabric.Sample(Body.UV+Bed.Resolve(Offset),Body.Inner);
            const double Falloff=1.73-1.27*FMath::Sqrt(Coverage);
            Shadow.Add({S.P+S.N*.008,S.N,{Falloff,0.}});
        }
    }

    TArray<int32> Vertex;
    Vertex.Init(INDEX_NONE,Total);
    const int Corners[]={0,1,NX,NX+1,Stride,Stride+1,Stride+NX,Stride+NX+1};
    const int Axis[]={1,NX,Stride};
    const FVector3f Unit[]={FVector3f(1,0,0),FVector3f(0,1,0),FVector3f(0,0,1)};
    auto Gradient=[&](int Key)
    {
        return FVector3f(Field[Key-1]-Field[Key+1],Field[Key-NX]-Field[Key+NX],
            Field[Key-Stride]-Field[Key+Stride]);
    };
    // One shared vertex per cut cell. Walk each positive grid edge exactly
    // once. Its four incident cells form a quad, wound clockwise for UE.
    for(int K=1;K<NZ-2;K++) for(int J=1;J<NY-2;J++) for(int I=1;I<NX-2;I++)
    {
        const int Key=I+J*NX+K*Stride;
        int Mask=0;
        for(int C=0;C<8;C++) Mask|=int(Field[Key+Corners[C]]>=Level)<<C;
        if(Mask==0 || Mask==255) continue;
        const int Id=Points.Num();
        Vertex[Key]=Id;
        FVector3f Position=FVector3f::ZeroVector,Normal=FVector3f::ZeroVector;
        int Edges=0;
        for(int Dim=0;Dim<3;Dim++)
        {
            const int Bit=1<<Dim;
            for(int C=0;C<8;++C)
            {
                if((C&Bit) || !(((Mask>>C)^(Mask>>(C+Bit)))&1)) continue;
                const int A=Key+Corners[C],B=A+Axis[Dim];
                const float T=(Level-Field[A])/(Field[B]-Field[A]);
                Position+=FVector3f(float(C&1),float((C>>1)&1),float(C>>2))+Unit[Dim]*T;
                Normal+=FMath::Lerp(Gradient(A),Gradient(B),T);
                ++Edges;
                if(C!=0) continue;
                const int U=Axis[(Dim+1)%3],V=Axis[(Dim+2)%3];
                const int X=Vertex[Key-U],Y=Vertex[Key-V],Z=Vertex[Key-U-V];
                if(X<0 || Y<0 || Z<0) continue;
                if(Mask&1) Indices.Append({Id,Y,Z,Id,Z,X});
                else Indices.Append({Id,X,Z,Id,Z,Y});
            }
        }
        const FVector3f Local=(FVector3f(float(I),float(J),float(K))+Position/float(Edges)-Middle)*Cell;
        Points.Add(Body.P+(Right*Local.X+Forward*Local.Y+Up*Local.Z)*Pitch);
        Normals.Add((Right*Normal.X+Forward*Normal.Y+Up*Normal.Z).GetSafeNormal());
    }

    // Smooth only the optical normals across the net. This filters individual
    // sample ripples without smoothing away thin geometric connections.
    TArray<FVector> Sum;
    const int Rounds=PixelRadius>50?4:2;
    for(int Pass=0;Pass<Rounds;Pass++)
    {
        Sum.SetNumZeroed(Points.Num());
        for(int I=0;I<Indices.Num();I+=3)
        {
            const int A=Indices[I],B=Indices[I+1],C=Indices[I+2];
            Sum[A]+=Normals[B]+Normals[C];
            Sum[B]+=Normals[A]+Normals[C];
            Sum[C]+=Normals[A]+Normals[B];
        }
        for(int I=0;I<Points.Num();I++)
            Normals[I]=(Normals[I]*7.+Sum[I]).GetSafeNormal();
        Sum.Reset();
    }
}
}
