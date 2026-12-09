import { useState } from "react";
import { Quote, Play, ChevronLeft, ChevronRight, X } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { Button } from "@/components/ui/button";

const writtenTestimonials = [
{
  quote: "On n'interrompt plus les soins pour répondre au téléphone.",
  role: "Assistante dentaire",
  practice: "Cabinet 3 fauteuils"
},
{
  quote: "Relay protège notre flux clinique au quotidien.",
  role: "Chirurgien-dentiste",
  practice: "Cabinet libéral"
},
{
  quote: "Nos patients se sentent enfin entendus, même quand on est au fauteuil.",
  role: "Responsable de cabinet",
  practice: "Clinique multi-praticiens"
}];


const videoTestimonials = [
{
  id: 1,
  name: "Dr. Marie Dupont",
  role: "Chirurgien-dentiste",
  practice: "Cabinet dentaire Paris 15",
  thumbnail: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=600&fit=crop",
  duration: "1:42"
},
{
  id: 2,
  name: "Sophie Martin",
  role: "Assistante dentaire",
  practice: "Centre dentaire Lyon",
  thumbnail: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=600&fit=crop",
  duration: "2:15"
},
{
  id: 3,
  name: "Dr. Pierre Leroy",
  role: "Orthodontiste",
  practice: "Clinique Sourire Bordeaux",
  thumbnail: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&h=600&fit=crop",
  duration: "1:58"
}];


export function TestimonialsSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedVideo, setSelectedVideo] = useState<typeof videoTestimonials[0] | null>(null);

  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

  return (
    <section className="section-padding bg-primary-foreground">
      <div className="container-wide">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4">
              Témoignages
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold text-foreground">
              Utilisé dans de vrais cabinets dentaires.
            </h2>
          </div>

          {/* Two columns layout */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left column - Written testimonials */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-foreground mb-6">
                Ce qu'ils en disent
              </h3>
              {writtenTestimonials.map((testimonial, index) =>
              <div
                key={index}
                className="p-6 rounded-xl bg-card border border-border">
                
                  <Quote className="w-8 h-8 text-primary/30 mb-4" />
                  <p className="text-foreground font-medium mb-6 text-lg leading-relaxed">
                    « {testimonial.quote} »
                  </p>
                  <div className="pt-4 border-t border-border">
                    <p className="font-semibold text-foreground text-sm">
                      {testimonial.role}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {testimonial.practice}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right column - Video testimonials carousel */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-6">
                Témoignages vidéo
              </h3>
              
              <div className="relative">
                {/* Navigation buttons */}
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 bg-card shadow-elevated hover:bg-card"
                  onClick={scrollPrev}>
                  
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-card shadow-elevated hover:bg-card"
                  onClick={scrollNext}>
                  
                  <ChevronRight className="w-5 h-5" />
                </Button>

                {/* Carousel - Portrait format */}
                <div className="overflow-hidden px-2" ref={emblaRef}>
                  <div className="flex">
                    {videoTestimonials.map((video) =>
                    <div
                      key={video.id}
                      className="flex-[0_0_100%] min-w-0 px-2">
                      
                        <div
                        className="group cursor-pointer"
                        onClick={() => setSelectedVideo(video)}>
                        
                          {/* Portrait Thumbnail */}
                          <div className="relative aspect-[3/4] rounded-xl overflow-hidden mb-4">
                            <img
                            src={video.thumbnail}
                            alt={video.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                          
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/30 transition-colors" />
                            {/* Play button */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-16 h-16 rounded-full bg-card/95 flex items-center justify-center shadow-prominent group-hover:scale-110 transition-transform">
                                <Play className="w-7 h-7 text-primary ml-1" />
                              </div>
                            </div>
                            {/* Duration */}
                            <div className="absolute bottom-4 right-4 px-2 py-1 rounded bg-foreground/80 text-primary-foreground text-xs font-medium">
                              {video.duration}
                            </div>
                          </div>

                          {/* Info */}
                          <div className="text-center">
                            <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                              {video.name}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {video.role}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {video.practice}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dots indicator */}
                <div className="flex justify-center gap-2 mt-6">
                  {videoTestimonials.map((_, index) =>
                  <button
                    key={index}
                    className="w-2 h-2 rounded-full bg-border hover:bg-primary/50 transition-colors"
                    onClick={() => emblaApi?.scrollTo(index)} />

                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {selectedVideo &&
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 backdrop-blur-sm animate-fade-in"
        onClick={() => setSelectedVideo(null)}>
        
          <div
          className="relative w-full max-w-md mx-4 aspect-[3/4] bg-card rounded-xl overflow-hidden shadow-prominent"
          onClick={(e) => e.stopPropagation()}>
          
            {/* Close button */}
            <button
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-card/90 flex items-center justify-center hover:bg-card transition-colors"
            onClick={() => setSelectedVideo(null)}>
            
              <X className="w-5 h-5 text-foreground" />
            </button>

            {/* Video placeholder */}
            <div className="w-full h-full flex flex-col items-center justify-center bg-muted">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Play className="w-10 h-10 text-primary ml-1" />
              </div>
              <p className="text-foreground font-semibold mb-1">
                {selectedVideo.name}
              </p>
              <p className="text-sm text-muted-foreground">
                Vidéo témoignage • {selectedVideo.duration}
              </p>
              <p className="text-xs text-muted-foreground mt-4 px-6 text-center">
                (Placeholder — Intégrez vos vidéos ici)
              </p>
            </div>
          </div>
        </div>
      }
    </section>);

}