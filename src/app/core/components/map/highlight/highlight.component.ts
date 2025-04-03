import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-highlight',
  standalone: true,
  imports: [],
  templateUrl: './highlight.component.html',
  styleUrl: './highlight.component.scss'
})
export class HighlightComponent implements OnInit {

  public id: any;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    console.log(this.route.snapshot.params);
    //this.id = this.route.parent?.snapshot.paramMap.get('id');
    this.id = this.route.snapshot.params['id'];
    console.log('Hola Mundo');
  }
}
